import type { ModelOption } from "@/lib/types";

/**
 * Quality-first free-tier chain.
 * Higher rank = try first. Unknown models land at the bottom.
 * Tuned for “best free model until quota dies, then next”.
 */
const QUALITY_HINTS: Array<{ match: RegExp; rank: number; label?: string }> = [
  { match: /^auto$/i, rank: 10_000, label: "Auto (quality chain)" },
  { match: /claude.*opus|opus.*4|opus-4/i, rank: 9800 },
  { match: /claude.*sonnet|sonnet.*4|sonnet-4/i, rank: 9600 },
  { match: /gpt-4\.1|gpt-4o(?!-mini)|o3(?!-mini)|o1(?!-mini)/i, rank: 9500 },
  { match: /gemini.*2\.5.*pro|gemini-2\.5-pro/i, rank: 9400 },
  { match: /claude.*haiku|deepseek.*r1|r1-distill/i, rank: 9000 },
  { match: /gpt-4o-mini|o3-mini|o1-mini/i, rank: 8800 },
  { match: /gemini.*flash|gemini-2\.0|gemini-1\.5/i, rank: 8600 },
  { match: /big-pickle|opencode|open.?code/i, rank: 8400 },
  { match: /llama.?3\.3|llama-3\.3|qwen2\.5.?72|qwen.*72/i, rank: 8200 },
  { match: /groq|llama.?3\.1|mixtral|mistral.?large/i, rank: 8000 },
  { match: /kiro|pollinations|free/i, rank: 7200 },
];

const DEMO_CHAIN: ModelOption[] = [
  { id: "pollinations/demo-free", label: "Demo · Pollinations", rank: 400, available: true },
  { id: "opencode/demo-free", label: "Demo · OpenCode", rank: 300, available: true },
  { id: "gemini-flash/demo-free", label: "Demo · Gemini Flash", rank: 200, available: true },
  { id: "groq-llama/demo-free", label: "Demo · Groq Llama", rank: 100, available: true },
];

export function scoreModelId(id: string): number {
  for (const hint of QUALITY_HINTS) {
    if (hint.match.test(id)) return hint.rank;
  }
  return 500;
}

export function labelForModel(id: string): string {
  for (const hint of QUALITY_HINTS) {
    if (hint.label && hint.match.test(id)) return hint.label;
  }
  return id;
}

export function toModelOption(id: string, available = true): ModelOption {
  return {
    id,
    label: labelForModel(id),
    rank: scoreModelId(id),
    available,
  };
}

/** Sort best → worst; keep `auto` pinned first when present. */
export function rankModels(ids: string[]): ModelOption[] {
  const unique = [...new Set(ids.filter(Boolean))];
  return unique
    .map((id) => toModelOption(id, true))
    .sort((a, b) => b.rank - a.rank || a.id.localeCompare(b.id));
}

/**
 * Build the failover chain starting from the user's pick.
 * `auto` → full quality-ranked list (minus auto itself for attempts).
 */
const MAX_FAILOVER_ATTEMPTS = 8;

export function buildFailoverChain(
  selected: string,
  catalog: ModelOption[],
): string[] {
  const ranked = [...catalog]
    .filter((m) => m.available && m.id !== "auto")
    .sort((a, b) => b.rank - a.rank || a.id.localeCompare(b.id))
    .map((m) => m.id);

  if (!selected || selected === "auto") {
    const base = ranked.length > 0 ? ranked : DEMO_CHAIN.map((m) => m.id);
    return base.slice(0, MAX_FAILOVER_ATTEMPTS);
  }

  const rest = ranked.filter((id) => id !== selected);
  return [selected, ...rest].slice(0, MAX_FAILOVER_ATTEMPTS);
}

export function demoChain(): ModelOption[] {
  return DEMO_CHAIN.map((m) => ({ ...m }));
}

export function isQuotaOrCapacityError(status: number, body: string): boolean {
  if (status === 429 || status === 402 || status === 503) return true;
  const t = body.toLowerCase();
  return (
    t.includes("quota") ||
    t.includes("rate limit") ||
    t.includes("rate_limit") ||
    t.includes("capacity") ||
    t.includes("overloaded") ||
    (t.includes("tokens") && t.includes("exceed")) ||
    t.includes("insufficient")
  );
}
