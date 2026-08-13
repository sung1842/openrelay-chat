/**
 * Call local OpenRelay /api/chat to solicit file edits from a model.
 */

const API = process.env.SUITE_API || "http://localhost:3000/api/chat?stream=0";

export async function listModels() {
  const res = await fetch("http://localhost:3000/api/models", { cache: "no-store" });
  return res.json();
}

export function pickModels(catalog) {
  const models = catalog.models || [];
  const chain = catalog.chain || [];
  const paid =
    chain.find((m) => /opus|sonnet|gpt-4\.1|gpt-4o(?!-mini)|o3/i.test(m.id))?.id ||
    chain[0]?.id ||
    "auto";
  const freePreferred = [
    /pollinations/i,
    /groq/i,
    /gemini.*flash/i,
    /llama/i,
    /qwen/i,
    /haiku/i,
    /gpt-4o-mini|o3-mini|o1-mini|mini/i,
  ];
  let free;
  for (const re of freePreferred) {
    free = models.find((m) => re.test(m.id))?.id || chain.find((m) => re.test(m.id))?.id;
    if (free && free !== paid) break;
  }
  free = free || chain[Math.min(8, chain.length - 1)]?.id || "auto";
  return { paid, free };
}

function buildUserPrompt(task, fileMap) {
  const files = Object.entries(fileMap)
    .map(([rel, body]) => `### FILE: ${rel}\n\`\`\`\n${body}\n\`\`\``)
    .join("\n\n");
  return `You are editing an OpenRelay Next.js repo. Implement ONLY this task.

TASK:
${task.prompt}

RULES:
- Return FULL updated file contents for each changed file.
- Use exactly this format for every file:
### FILE: relative/path.tsx
\`\`\`ts
...entire file...
\`\`\`
- Do not change unrelated files.
- No explanations outside FILE blocks.

CURRENT FILES:
${files}
`;
}

export function parseFileBlocks(text) {
  const out = {};
  const re =
    /### FILE:\s*([^\n]+)\n```(?:tsx?|javascript|typescript)?\n([\s\S]*?)```/gi;
  let m;
  while ((m = re.exec(text))) {
    const rel = m[1].trim().replace(/^[./]+/, "");
    out[rel] = m[2].replace(/\n$/, "");
  }
  return out;
}

export async function askModel({ model, task, fileMap, turn = 0, timeoutMs = 120_000 }) {
  const content = buildUserPrompt(task, fileMap);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        turn,
        messages: [{ role: "user", content }],
      }),
      signal: ac.signal,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `chat ${res.status}`);
    }
    const text = data.content || "";
    const files = parseFileBlocks(text);
    return {
      model: data.model || model,
      mode: data.mode,
      routeEvents: data.routeEvents || [],
      text,
      files,
    };
  } catch (e) {
    if (e.name === "AbortError") throw new Error(`chat timeout after ${timeoutMs}ms`);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
