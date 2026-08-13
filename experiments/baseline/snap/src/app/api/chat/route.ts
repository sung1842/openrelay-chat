import { NextResponse } from "next/server";
import type { ChatStreamEvent, IncomingMessage } from "@/lib/types";
import { listModels, completeWithFailover, streamWithFailover } from "@/server/omniroute";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

function encodeSse(event: ChatStreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const wantStream = url.searchParams.get("stream") !== "0";

  let body: {
    messages?: IncomingMessage[];
    turn?: number;
    model?: string;
  };

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = body.messages ?? [];
  const turn = body.turn ?? 0;
  const selectedModel = body.model?.trim() || "auto";
  const lastUser = [...messages].reverse().find((m) => m.role === "user");

  if (!lastUser?.content?.trim()) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  const catalog = await listModels();
  // Prefer short quality chain for failover; allow any picker model as start.
  const pool =
    selectedModel === "auto" || !catalog.models.some((m) => m.id === selectedModel)
      ? catalog.chain
      : [
          ...catalog.models.filter((m) => m.id === selectedModel),
          ...catalog.chain.filter((m) => m.id !== selectedModel),
        ];

  if (!wantStream) {
    const result = await completeWithFailover({
      messages,
      selectedModel,
      catalog: pool,
      turn,
    });
    return NextResponse.json({
      content: result.content,
      model: result.model,
      mode: result.mode,
      routeEvents: result.routeEvents,
      decisionHeader: result.decisionHeader,
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const push = (event: ChatStreamEvent) => {
        controller.enqueue(encoder.encode(encodeSse(event)));
      };

      try {
        await streamWithFailover(
          {
            messages,
            selectedModel,
            catalog: pool,
            turn,
            signal: req.signal,
          },
          {
            onMeta: (info) =>
              push({
                type: "meta",
                mode: info.mode,
                model: info.model,
                routeEvents: info.routeEvents,
              }),
            onDelta: (text) => push({ type: "delta", text }),
            onDone: (info) =>
              push({
                type: "done",
                model: info.model,
                routeEvents: info.routeEvents,
              }),
            onError: (message, routeEvents) =>
              push({ type: "error", message, routeEvents }),
          },
        );
      } catch (err) {
        push({
          type: "error",
          message: err instanceof Error ? err.message : "Stream failed",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
