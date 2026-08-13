/**
 * Server-only OmniRoute gateway client.
 * Keep all env keys + network I/O here so client bundles never touch them.
 */

import {
  buildFailoverChain,
  demoChain,
  isQuotaOrCapacityError,
  rankModels,
  toModelOption,
} from "@/server/model-chain";
import type {
  ChatMode,
  IncomingMessage,
  ModelOption,
  ModelsApiResponse,
  RouteEvent,
} from "@/lib/types";

export type OmniConfig = {
  base: string;
  key: string;
};

export function getOmniConfig(): OmniConfig {
  return {
    base: (process.env.OMNIROUTE_BASE_URL ?? "http://127.0.0.1:20128/v1").replace(
      /\/$/,
      "",
    ),
    key: process.env.OMNIROUTE_API_KEY ?? "",
  };
}

function authHeaders(key: string): HeadersInit {
  return key ? { Authorization: `Bearer ${key}` } : {};
}

export async function probeHealth(): Promise<{
  ok: boolean;
  mode: ChatMode;
  message: string;
  base: string;
  modelCount: number | null;
}> {
  const { base, key } = getOmniConfig();
  try {
    const res = await fetch(`${base}/models`, {
      headers: authHeaders(key),
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) {
      return {
        ok: false,
        mode: "demo",
        message: `OmniRoute responded ${res.status}. Using demo failover.`,
        base,
        modelCount: null,
      };
    }
    const data = (await res.json()) as { data?: unknown[] };
    return {
      ok: true,
      mode: "omniroute",
      message: "OmniRoute connected",
      base,
      modelCount: Array.isArray(data.data) ? data.data.length : null,
    };
  } catch {
    return {
      ok: false,
      mode: "demo",
      message: "OmniRoute offline. Demo mode simulates free-tier failover.",
      base,
      modelCount: null,
    };
  }
}

type RawModel = { id?: string; owned_by?: string };

export async function listModels(): Promise<ModelsApiResponse> {
  const { base, key } = getOmniConfig();
  const auto = toModelOption("auto", true);

  try {
    const res = await fetch(`${base}/models`, {
      headers: authHeaders(key),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      const chain = demoChain();
      return {
        mode: "demo",
        chain,
        models: [auto, ...chain],
        defaultModel: "auto",
      };
    }

    const data = (await res.json()) as { data?: RawModel[] };
    const ids = (data.data ?? [])
      .map((m) => m.id)
      .filter((id): id is string => Boolean(id));

    // Cap picker for UI; keep a short quality chain so failover stays fast.
    const ranked = rankModels(ids);
    const top = ranked.slice(0, 40);
    const chain = (top.length > 0 ? top : demoChain()).slice(0, 10);

    return {
      mode: "omniroute",
      chain,
      models: [auto, ...top],
      defaultModel: process.env.OMNIROUTE_MODEL?.trim() || "auto",
    };
  } catch {
    const chain = demoChain();
    return {
      mode: "demo",
      chain,
      models: [auto, ...chain],
      defaultModel: "auto",
    };
  }
}

export type CompletionAttempt = {
  model: string;
  content: string;
  decisionHeader: string | null;
  routeEvents: RouteEvent[];
};

type StreamHandlers = {
  onMeta: (info: {
    model: string;
    mode: ChatMode;
    routeEvents: RouteEvent[];
  }) => void;
  onDelta: (text: string) => void;
  onDone: (info: { model: string; routeEvents: RouteEvent[] }) => void;
  onError: (message: string, routeEvents: RouteEvent[]) => void;
};

function demoContent(userText: string, model: string): string {
  return [
    `(demo · ${model})`,
    "",
    "OmniRoute offline — demo failover.",
    `요청 요약: ${userText.slice(0, 240)}${userText.length > 240 ? "…" : ""}`,
  ].join("\n");
}

/** Non-stream completion with quality-chain failover. */
export async function completeWithFailover(opts: {
  messages: IncomingMessage[];
  selectedModel: string;
  catalog: ModelOption[];
  turn: number;
}): Promise<CompletionAttempt & { mode: ChatMode }> {
  const { messages, selectedModel, catalog, turn } = opts;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const userText = lastUser?.content ?? "";
  const chain = buildFailoverChain(selectedModel, catalog);
  const routeEvents: RouteEvent[] = [];
  const { base, key } = getOmniConfig();

  let prev: string | undefined;

  for (const model of chain) {
    try {
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(key),
        },
        body: JSON.stringify({
          model,
          messages: messages.map(({ role, content }) => ({ role, content })),
          temperature: 0.4,
          stream: false,
        }),
        signal: AbortSignal.timeout(90_000),
      });

      const raw = await res.text();

      if (!res.ok) {
        if (isQuotaOrCapacityError(res.status, raw) || res.status >= 500) {
          routeEvents.push({
            at: Date.now(),
            from: prev ?? model,
            to: chain[chain.indexOf(model) + 1] ?? model,
            reason: `quota/capacity: ${res.status} on ${model}`,
          });
          prev = model;
          continue;
        }
        throw new Error(`OmniRoute ${res.status}: ${raw.slice(0, 200)}`);
      }

      const { content, usedModel } = parseCompletionBody(raw, model);
      const decisionHeader = res.headers.get("x-omniroute-decision");
      routeEvents.push({
        at: Date.now(),
        from: prev,
        to: usedModel,
        reason: decisionHeader ?? `served by ${usedModel}`,
      });

      return {
        model: usedModel,
        content,
        decisionHeader,
        routeEvents,
        mode: "omniroute",
      };
    } catch {
      routeEvents.push({
        at: Date.now(),
        from: prev,
        to: model,
        reason: `error trying ${model}`,
      });
      prev = model;
    }
  }

  // Demo rotate when gateway unreachable / chain exhausted
  const demo = demoChain();
  const idx = turn % demo.length;
  const model = demo[idx].id;
  const prevDemo = turn > 0 ? demo[(turn - 1) % demo.length].id : undefined;
  if (prevDemo && prevDemo !== model) {
    routeEvents.push({
      at: Date.now(),
      from: prevDemo,
      to: model,
      reason: "demo: simulated free-tier quota exhausted",
    });
  } else {
    routeEvents.push({
      at: Date.now(),
      to: model,
      reason: "demo: routed to free provider",
    });
  }

  return {
    model,
    content: demoContent(userText, model),
    decisionHeader: null,
    routeEvents,
    mode: "demo",
  };
}

/**
 * Stream first successful model; on quota mid-attempt, try next without
 * streaming partial garbage to the client until a winner starts.
 */
export async function streamWithFailover(
  opts: {
    messages: IncomingMessage[];
    selectedModel: string;
    catalog: ModelOption[];
    turn: number;
    signal?: AbortSignal;
  },
  handlers: StreamHandlers,
): Promise<void> {
  const { messages, selectedModel, catalog, turn, signal } = opts;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const userText = lastUser?.content ?? "";
  const chain = buildFailoverChain(selectedModel, catalog);
  const routeEvents: RouteEvent[] = [];
  const { base, key } = getOmniConfig();
  let prev: string | undefined;

  for (const model of chain) {
    if (signal?.aborted) {
      handlers.onError("Aborted", routeEvents);
      return;
    }

    try {
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(key),
        },
        body: JSON.stringify({
          model,
          messages: messages.map(({ role, content }) => ({ role, content })),
          temperature: 0.4,
          stream: true,
        }),
        signal: signal ?? AbortSignal.timeout(90_000),
      });

      if (!res.ok) {
        const errText = await res.text();
        if (isQuotaOrCapacityError(res.status, errText) || res.status >= 500) {
          const next = chain[chain.indexOf(model) + 1];
          routeEvents.push({
            at: Date.now(),
            from: model,
            to: next ?? model,
            reason: `quota/capacity: ${res.status} on ${model}`,
          });
          prev = model;
          continue;
        }
        handlers.onError(`OmniRoute ${res.status}`, routeEvents);
        return;
      }

      const decisionHeader = res.headers.get("x-omniroute-decision");
      routeEvents.push({
        at: Date.now(),
        from: prev,
        to: model,
        reason: decisionHeader ?? `streaming ${model}`,
      });

      handlers.onMeta({ model, mode: "omniroute", routeEvents: [...routeEvents] });

      if (!res.body) {
        handlers.onError("Empty stream body", routeEvents);
        return;
      }

      const usedModel = await pipeSseToHandlers(res.body, model, handlers);
      handlers.onDone({
        model: usedModel,
        routeEvents: [
          ...routeEvents,
          {
            at: Date.now(),
            to: usedModel,
            reason: "stream complete",
          },
        ],
      });
      return;
    } catch (err) {
      if (signal?.aborted) {
        handlers.onError("Aborted", routeEvents);
        return;
      }
      routeEvents.push({
        at: Date.now(),
        from: prev,
        to: model,
        reason: `error trying ${model}: ${err instanceof Error ? err.message : "fail"}`,
      });
      prev = model;
    }
  }

  // Demo stream (instant fake tokens)
  const demo = demoChain();
  const idx = turn % demo.length;
  const model = demo[idx].id;
  const content = demoContent(userText, model);
  routeEvents.push({
    at: Date.now(),
    to: model,
    reason: "demo: routed to free provider",
  });
  handlers.onMeta({ model, mode: "demo", routeEvents: [...routeEvents] });
  // Chunk for perceived streaming
  const step = 24;
  for (let i = 0; i < content.length; i += step) {
    handlers.onDelta(content.slice(i, i + step));
  }
  handlers.onDone({ model, routeEvents });
}

function parseCompletionBody(
  raw: string,
  fallbackModel: string,
): { content: string; usedModel: string } {
  if (raw.trimStart().startsWith("data:")) {
    let content = "";
    let usedModel = fallbackModel;
    for (const line of raw.split("\n")) {
      const payload = line.replace(/^data:\s*/, "").trim();
      if (!line.startsWith("data:") || !payload || payload === "[DONE]") continue;
      try {
        const chunk = JSON.parse(payload) as {
          model?: string;
          choices?: Array<{
            delta?: { content?: string };
            message?: { content?: string };
          }>;
        };
        content +=
          chunk.choices?.[0]?.delta?.content ??
          chunk.choices?.[0]?.message?.content ??
          "";
        if (chunk.model) usedModel = chunk.model;
      } catch {
        /* skip */
      }
    }
    return { content, usedModel };
  }

  const data = JSON.parse(raw) as {
    choices?: Array<{ message?: { content?: string } }>;
    model?: string;
  };
  return {
    content: data.choices?.[0]?.message?.content ?? "",
    usedModel: data.model ?? fallbackModel,
  };
}

async function pipeSseToHandlers(
  body: ReadableStream<Uint8Array>,
  fallbackModel: string,
  handlers: Pick<StreamHandlers, "onDelta">,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let usedModel = fallbackModel;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.replace(/^data:\s*/, "");
      if (!payload || payload === "[DONE]") continue;
      try {
        const chunk = JSON.parse(payload) as {
          model?: string;
          choices?: Array<{ delta?: { content?: string } }>;
        };
        if (chunk.model) usedModel = chunk.model;
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) handlers.onDelta(text);
      } catch {
        /* skip malformed */
      }
    }
  }

  return usedModel;
}
