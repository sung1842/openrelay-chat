/** Shared API contracts — safe for client + server. No secrets, no gateway I/O. */

export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  model?: string;
  createdAt: number;
};

export type RouteEvent = {
  at: number;
  from?: string;
  to: string;
  reason: string;
};

export type ChatMode = "omniroute" | "demo";

export type ModelOption = {
  id: string;
  label: string;
  /** Higher = stronger / preferred first in the quality chain */
  rank: number;
  provider?: string;
  available: boolean;
};

export type ModelsApiResponse = {
  mode: ChatMode;
  /** Quality-ranked chain used for auto failover */
  chain: ModelOption[];
  /** Full catalog (subset) for the picker */
  models: ModelOption[];
  defaultModel: string;
};

export type HealthApiResponse = {
  ok: boolean;
  mode: ChatMode;
  message: string;
  base: string;
  modelCount?: number | null;
};

/** Non-streaming JSON fallback (errors / demo) */
export type ChatApiResponse = {
  content: string;
  model: string;
  mode: ChatMode;
  routeEvents: RouteEvent[];
  decisionHeader?: string | null;
};

/** SSE event payloads from POST /api/chat?stream=1 */
export type ChatStreamMeta = {
  type: "meta";
  mode: ChatMode;
  model: string;
  routeEvents: RouteEvent[];
};

export type ChatStreamDelta = {
  type: "delta";
  text: string;
};

export type ChatStreamDone = {
  type: "done";
  model: string;
  routeEvents: RouteEvent[];
};

export type ChatStreamError = {
  type: "error";
  message: string;
  routeEvents?: RouteEvent[];
};

export type ChatStreamEvent =
  | ChatStreamMeta
  | ChatStreamDelta
  | ChatStreamDone
  | ChatStreamError;

export type IncomingMessage = {
  role: ChatRole;
  content: string;
};
