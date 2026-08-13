/**
 * Browser-only chat helpers. Talks to /api/* only — never imports server modules.
 */

import type {
  ChatStreamEvent,
  IncomingMessage,
  ModelsApiResponse,
  RouteEvent,
} from "@/lib/types";

export type StreamCallbacks = {
  onMeta?: (info: {
    model: string;
    mode: "omniroute" | "demo";
    routeEvents: RouteEvent[];
  }) => void;
  onDelta: (text: string) => void;
  onDone: (info: { model: string; routeEvents: RouteEvent[] }) => void;
  onError: (message: string, routeEvents?: RouteEvent[]) => void;
};

export async function fetchModels(signal?: AbortSignal): Promise<ModelsApiResponse> {
  const res = await fetch("/api/models", { cache: "no-store", signal });
  if (!res.ok) throw new Error(`models ${res.status}`);
  return (await res.json()) as ModelsApiResponse;
}

export async function streamChat(opts: {
  messages: IncomingMessage[];
  model: string;
  turn: number;
  signal?: AbortSignal;
  callbacks: StreamCallbacks;
}): Promise<void> {
  const { messages, model, turn, signal, callbacks } = opts;

  const res = await fetch("/api/chat?stream=1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, model, turn }),
    signal,
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    callbacks.onError(err.error ?? `HTTP ${res.status}`);
    return;
  }

  if (!res.body) {
    callbacks.onError("No response body");
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const line = part
        .split("\n")
        .find((l) => l.startsWith("data:"));
      if (!line) continue;
      const payload = line.replace(/^data:\s*/, "").trim();
      if (!payload) continue;

      let event: ChatStreamEvent;
      try {
        event = JSON.parse(payload) as ChatStreamEvent;
      } catch {
        continue;
      }

      switch (event.type) {
        case "meta":
          callbacks.onMeta?.({
            model: event.model,
            mode: event.mode,
            routeEvents: event.routeEvents,
          });
          break;
        case "delta":
          callbacks.onDelta(event.text);
          break;
        case "done":
          callbacks.onDone({
            model: event.model,
            routeEvents: event.routeEvents,
          });
          break;
        case "error":
          callbacks.onError(event.message, event.routeEvents);
          break;
      }
    }
  }
}
