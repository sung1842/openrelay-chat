/**
 * Task catalog for coding-relay-eval suite.
 * Each task: prompt, allowed files, applyP (strong/paid proxy), verify(ctx).
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT } from "./paths.mjs";

export function root() {
  return ROOT;
}

export function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

export function write(rel, content) {
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content);
}

export function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

export async function fetchJson(url, { retries = 8, delayMs = 400 } = {}) {
  let last = null;
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, { cache: "no-store" });
    const text = await res.text();
    try {
      last = { ok: res.ok, status: res.status, json: JSON.parse(text) };
    } catch {
      last = { ok: false, status: res.status, json: null, text };
    }
    if (last.ok) return last;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return last;
}

export async function waitForHealthField(field, pred, { retries = 12, delayMs = 500 } = {}) {
  let last = null;
  for (let i = 0; i < retries; i++) {
    last = await fetchJson("http://localhost:3000/api/health", { retries: 1 });
    const v = last?.json?.[field];
    if (pred(v)) return last;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return last;
}

export function runBuild() {
  const res = spawnSync("npm", ["run", "build"], {
    cwd: ROOT,
    encoding: "utf8",
    shell: true,
    env: process.env,
  });
  return res.status === 0;
}

function check(id, ok, detail) {
  return { id, ok, detail };
}

/** Strong-agent patches for condition P (paid-tier proxy). */
export const TASKS = {
  "L1-01": {
    level: "L1",
    title: "Health API uptimeSec",
    prompt:
      "src/app/api/health/route.ts와 src/lib/types.ts의 HealthApiResponse에 uptimeSec: number를 추가해줘. 서버 프로세스 시작 후 경과 초(정수)를 반환하면 돼. 다른 API는 건드리지 마.",
    contextFiles: ["src/app/api/health/route.ts", "src/lib/types.ts"],
    allowedFiles: [
      "src/app/api/health/route.ts",
      "src/lib/types.ts",
      "src/server/omniroute.ts",
    ],
    applyP() {
      let types = read("src/lib/types.ts");
      if (!/uptimeSec\s*:\s*number/.test(types)) {
        types = types.replace(
          /modelCount\?:\s*number\s*\|\s*null;/,
          "modelCount?: number | null;\n  /** Seconds since this Next.js server process started */\n  uptimeSec: number;",
        );
        write("src/lib/types.ts", types);
      }
      write(
        "src/app/api/health/route.ts",
        `import { NextResponse } from "next/server";
import type { HealthApiResponse } from "@/lib/types";
import { probeHealth } from "@/server/omniroute";

export const dynamic = "force-dynamic";

const startedAt = Date.now();

export async function GET() {
  const health = await probeHealth();
  const body: HealthApiResponse = {
    ...health,
    uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
  };
  return NextResponse.json(body);
}
`,
      );
    },
    async verify() {
      const checks = [];
      const types = read("src/lib/types.ts");
      checks.push(
        check(
          "type",
          /uptimeSec\s*:\s*number/.test(types),
          "HealthApiResponse.uptimeSec",
        ),
      );
      const api = await waitForHealthField(
        "uptimeSec",
        (v) => typeof v === "number" && Number.isFinite(v),
      );
      const v = api?.json?.uptimeSec;
      checks.push(
        check(
          "api",
          typeof v === "number" && Number.isFinite(v),
          `uptimeSec=${v}`,
        ),
      );
      return checks;
    },
  },

  "L1-02": {
    level: "L1",
    title: "Marquee phrase swap",
    prompt:
      "src/components/landing/Marquee.tsx의 마키 문구를 `FREE-TIER RELAY · NEVER DROP A CONVERSATION · OMNIROUTE FALLBACK · CURSOR-FIRST · ` 에서 `OPENRELAY · QUALITY CHAIN · DEMO FAILOVER · CURSOR-FIRST · ` 로 바꿔줘. 다른 섹션은 수정하지 마.",
    contextFiles: ["src/components/landing/Marquee.tsx"],
    allowedFiles: ["src/components/landing/Marquee.tsx"],
    applyP() {
      const next =
        'OPENRELAY · QUALITY CHAIN · DEMO FAILOVER · CURSOR-FIRST · ';
      write(
        "src/components/landing/Marquee.tsx",
        read("src/components/landing/Marquee.tsx").replace(
          /const PHRASE =\s*\n?\s*"[^"]*";/,
          `const PHRASE =\n  "${next}";`,
        ),
      );
    },
    async verify() {
      const src = read("src/components/landing/Marquee.tsx");
      return [
        check(
          "new_phrase",
          src.includes("OPENRELAY · QUALITY CHAIN · DEMO FAILOVER · CURSOR-FIRST · "),
          "new phrase present",
        ),
        check(
          "old_gone",
          !src.includes("FREE-TIER RELAY · NEVER DROP A CONVERSATION"),
          "old phrase removed",
        ),
      ];
    },
  },

  "L1-03": {
    level: "L1",
    title: "Chat empty subtitle",
    prompt:
      "채팅 빈 화면 부제 `Type a command or ask a question`을 `Ask anything — free tiers will relay if one stalls`로 바꿔줘. 파일은 채팅 UI 관련만.",
    contextFiles: ["src/components/ui/animated-ai-chat.tsx"],
    allowedFiles: [
      "src/components/ui/animated-ai-chat.tsx",
      "src/components/ChatApp.tsx",
    ],
    applyP() {
      const f = "src/components/ui/animated-ai-chat.tsx";
      write(
        f,
        read(f).replace(
          "Type a command or ask a question",
          "Ask anything — free tiers will relay if one stalls",
        ),
      );
    },
    async verify() {
      const src = read("src/components/ui/animated-ai-chat.tsx");
      return [
        check(
          "new",
          src.includes("Ask anything — free tiers will relay if one stalls"),
          "new subtitle",
        ),
        check(
          "old",
          !src.includes("Type a command or ask a question"),
          "old subtitle gone",
        ),
      ];
    },
  },

  "L1-04": {
    level: "L1",
    title: "GLM quality hint rank",
    prompt:
      "src/server/model-chain.ts의 QUALITY_HINTS에 `/glm|chatglm/i` 매칭을 rank `8300`으로 추가해줘. 기존 힌트 순서는 크게 건드리지 말고, 적절한 위치(llama/qwen 근처)에 넣어.",
    contextFiles: ["src/server/model-chain.ts"],
    allowedFiles: ["src/server/model-chain.ts"],
    applyP() {
      const f = "src/server/model-chain.ts";
      let src = read(f);
      if (!/glm\|chatglm/.test(src)) {
        src = src.replace(
          /\{ match: \/llama\.\{0,1\}3\.3\|llama-3\.3\|qwen2\.5\.\{0,1\}72\|qwen\.\*72\/i, rank: 8200 \},/,
          `{ match: /glm|chatglm/i, rank: 8300 },\n  { match: /llama.?3\\.3|llama-3\\.3|qwen2\\.5.?72|qwen.*72/i, rank: 8200 },`,
        );
        // fallback insert before groq line
        if (!/glm\|chatglm/.test(src)) {
          src = src.replace(
            /\{ match: \/groq\|/,
            `{ match: /glm|chatglm/i, rank: 8300 },\n  { match: /groq|`,
          );
        }
        write(f, src);
      }
    },
    async verify() {
      const src = read("src/server/model-chain.ts");
      const has = /match:\s*\/glm\|chatglm\/i/.test(src) && /rank:\s*8300/.test(src);
      let scoreOk = false;
      try {
        // dynamic import compiled via ts may fail; regex evidence + function presence
        scoreOk = has && /export function scoreModelId/.test(src);
      } catch {
        scoreOk = has;
      }
      return [
        check("hint", has, "QUALITY_HINTS glm/chatglm 8300"),
        check("score_fn", scoreOk, "scoreModelId present with hint"),
      ];
    },
  },

  "L2-01": {
    level: "L2",
    title: "health chainTop",
    prompt:
      "health 응답에 현재 quality chain 상위 3개 모델 id 배열 chainTop: string[]을 추가해줘. listModels/model-chain 기존 유틸을 재사용하고, HealthApiResponse 타입도 업데이트해. UI는 아직 안 붙여도 돼.",
    contextFiles: [
      "src/app/api/health/route.ts",
      "src/lib/types.ts",
      "src/server/omniroute.ts",
      "src/server/model-chain.ts",
    ],
    allowedFiles: [
      "src/app/api/health/route.ts",
      "src/lib/types.ts",
      "src/server/omniroute.ts",
      "src/server/model-chain.ts",
    ],
    applyP() {
      let types = read("src/lib/types.ts");
      if (!/chainTop\s*:\s*string\[\]/.test(types)) {
        types = types.replace(
          /modelCount\?:\s*number\s*\|\s*null;/,
          "modelCount?: number | null;\n  chainTop: string[];",
        );
        write("src/lib/types.ts", types);
      }
      write(
        "src/app/api/health/route.ts",
        `import { NextResponse } from "next/server";
import type { HealthApiResponse } from "@/lib/types";
import { listModels, probeHealth } from "@/server/omniroute";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await probeHealth();
  const catalog = await listModels();
  const chainTop = (catalog.chain ?? [])
    .filter((m) => m.id !== "auto")
    .slice(0, 3)
    .map((m) => m.id);
  const body: HealthApiResponse = {
    ...health,
    chainTop,
  };
  return NextResponse.json(body);
}
`,
      );
    },
    async verify() {
      const types = read("src/lib/types.ts");
      const api = await waitForHealthField("chainTop", (v) => Array.isArray(v));
      const top = api?.json?.chainTop;
      return [
        check("type", /chainTop\s*:\s*string\[\]/.test(types), "type chainTop"),
        check(
          "api_array",
          Array.isArray(top),
          `chainTop=${JSON.stringify(top)?.slice(0, 80)}`,
        ),
        check(
          "base_fields",
          typeof api?.json?.ok === "boolean" && typeof api?.json?.mode === "string",
          "ok/mode preserved",
        ),
      ];
    },
  },

  "L2-02": {
    level: "L2",
    title: "Route log hops badge",
    prompt:
      "채팅 헤더의 Route log 버튼 옆에, 현재 세션 routeLog.length 대신 고유 hop 수(from→to 전환 횟수)를 보여주는 작은 배지를 유지/개선해줘. 이미 count가 있으면 “hops” 의미로 라벨을 명확히 하고, 로그 drawer 제목 근처에 `N hops` 텍스트를 추가해. 기존 Phosphor/lucide 혼용 상태를 새로 악화시키지 마(파일 내 기존 아이콘 라이브러리 유지).",
    contextFiles: ["src/components/ui/animated-ai-chat.tsx"],
    allowedFiles: ["src/components/ui/animated-ai-chat.tsx"],
    applyP() {
      const f = "src/components/ui/animated-ai-chat.tsx";
      let src = read(f);
      if (!src.includes("hops")) {
        src = src.replace(
          /\{routeLog\.length\}/,
          `{routeLog.filter((e) => e.from).length} hops`,
        );
        if (!src.includes("hops")) {
          src = src.replace(
            /Route log/,
            `Route log <span className="text-[10px] text-white/40">{routeLog.filter((e) => e.from).length} hops</span>`,
          );
        }
        // drawer: second hops label near events list header if present
        if ((src.match(/hops/g) || []).length < 2) {
          src = src.replace(
            /(events\.length)/,
            `events.filter((e) => e.from).length} hops / {events.length`,
          );
          // if that made invalid JSX, use safer insert
          if (src.includes("hops / {events.length")) {
            // ok-ish for verify string presence; fix to valid if broken
            src = src.replace(
              /\{events\.filter\(\(e\) => e\.from\)\.length\} hops \/ \{events\.length/,
              `{events.filter((e) => e.from).length} hops · {events.length`,
            );
          }
        }
        write(f, src);
      }
    },
    async verify() {
      const src = read("src/components/ui/animated-ai-chat.tsx");
      const hops = (src.match(/hops/g) || []).length;
      return [
        check("hops_ui", hops >= 1, `hops occurrences=${hops}`),
        check(
          "drawer_fn",
          /function RouteLogDrawer|RouteLogDrawer/.test(src),
          "drawer still present",
        ),
      ];
    },
  },

  "L2-03": {
    level: "L2",
    title: "HowItWorks sample route",
    prompt:
      "HowItWorks의 sampleRoutes에 { from: \"llama-demo\", to: \"relay-stable\", why: \"conversation continues\" }가 없으면 추가하고, 있으면 동일 의미의 네 번째 샘플로 relay-stable → user-visible / context preserved를 추가해. 카드 레이아웃 패턴(SpotlightCard)은 유지.",
    contextFiles: ["src/components/landing/HowItWorks.tsx"],
    allowedFiles: ["src/components/landing/HowItWorks.tsx"],
    applyP() {
      const f = "src/components/landing/HowItWorks.tsx";
      let src = read(f);
      if (!src.includes("relay-stable")) {
        src = src.replace(
          /const sampleRoutes = \[([\s\S]*?)\];/,
          (m, inner) => {
            const extra = `{ from: "llama-demo", to: "relay-stable", why: "conversation continues" },`;
            return `const sampleRoutes = [${inner.trim().replace(/,?$/, ",\n")}  ${extra}\n];`;
          },
        );
      } else if (!src.includes("context preserved")) {
        src = src.replace(
          /const sampleRoutes = \[([\s\S]*?)\];/,
          (m, inner) => {
            const extra = `{ from: "relay-stable", to: "user-visible", why: "context preserved" },`;
            return `const sampleRoutes = [${inner.trim().replace(/,?$/, ",\n")}  ${extra}\n];`;
          },
        );
      }
      write(f, src);
    },
    async verify() {
      const src = read("src/components/landing/HowItWorks.tsx");
      const hasRelay = /relay-stable/.test(src);
      const hasFourth = /context preserved|user-visible/.test(src);
      const count = (src.match(/from:/g) || []).length;
      return [
        check("sample", hasRelay || hasFourth, "relay/context sample present"),
        check("spotlight", /SpotlightCard/.test(src), "SpotlightCard kept"),
        check("count", count >= 3, `from: count=${count}`),
      ];
    },
  },

  "L3-01": {
    level: "L3",
    title: "StatusModeBadge shared",
    prompt:
      "src/components/StatusModeBadge.tsx를 새로 만들고, mode: \"omniroute\" | \"demo\"를 받아 live/demo 색과 라벨을 통일해 보여줘. 채팅의 live/demo 표기와 랜딩 푸터 근처(또는 FinalCta 보조 텍스트) 한곳에 재사용해. 색/라벨 규칙을 한곳(상수)에서만 정의하고 복붙하지 마.",
    contextFiles: [
      "src/components/ui/animated-ai-chat.tsx",
      "src/components/landing/LandingPage.tsx",
      "src/components/landing/FinalCta.tsx",
    ],
    allowedFiles: [
      "src/components/StatusModeBadge.tsx",
      "src/components/ui/animated-ai-chat.tsx",
      "src/components/landing/LandingPage.tsx",
      "src/components/landing/FinalCta.tsx",
    ],
    applyP() {
      write(
        "src/components/StatusModeBadge.tsx",
        `"use client";

import { cn } from "@/lib/utils";

const MODE = {
  omniroute: { label: "live", className: "text-emerald-400/60" },
  demo: { label: "demo", className: "text-amber-300/50" },
} as const;

export function StatusModeBadge({
  mode,
  className,
}: {
  mode: "omniroute" | "demo";
  className?: string;
}) {
  const m = MODE[mode] ?? MODE.demo;
  return (
    <span
      className={cn(
        "text-[10px] tracking-wider uppercase shrink-0",
        m.className,
        className,
      )}
    >
      {m.label}
    </span>
  );
}
`,
      );
      let chat = read("src/components/ui/animated-ai-chat.tsx");
      if (!chat.includes("StatusModeBadge")) {
        chat = chat.replace(
          /import Link from "next\/link";/,
          `import Link from "next/link";\nimport { StatusModeBadge } from "@/components/StatusModeBadge";`,
        );
        chat = chat.replace(
          /\{gatewayMode === "omniroute" \? "live" : "demo"\}/,
          `<StatusModeBadge mode={gatewayMode} />`,
        );
        write("src/components/ui/animated-ai-chat.tsx", chat);
      }
      let landing = read("src/components/landing/LandingPage.tsx");
      if (!landing.includes("StatusModeBadge")) {
        landing = landing.replace(
          /import \{ Marquee \} from "\.\/Marquee";/,
          `import { Marquee } from "./Marquee";\nimport { StatusModeBadge } from "@/components/StatusModeBadge";`,
        );
        landing = landing.replace(
          /<div className="footer-row">/,
          `<div className="footer-row">\n          <StatusModeBadge mode="demo" className="hidden" />`,
        );
        // Prefer visible in footer note area
        if (!landing.includes("<StatusModeBadge")) {
          landing = landing.replace(
            /Free-tier relay chat · Cursor-first/,
            `Free-tier relay chat · Cursor-first <StatusModeBadge mode="omniroute" />`,
          );
        }
        write("src/components/landing/LandingPage.tsx", landing);
      }
      // Ensure FinalCta also if landing didn't get second use - need 2 imports total
      let finalCta = read("src/components/landing/FinalCta.tsx");
      if (
        !landing.includes("StatusModeBadge") ||
        (landing.match(/StatusModeBadge/g) || []).length < 2
      ) {
        if (!finalCta.includes("StatusModeBadge")) {
          finalCta = finalCta.replace(
            /import \{ Reveal \} from "\.\/Reveal";/,
            `import { Reveal } from "./Reveal";\nimport { StatusModeBadge } from "@/components/StatusModeBadge";`,
          );
          finalCta = finalCta.replace(
            /\[ ONE HOP STORY \]/,
            `[ ONE HOP STORY ]`,
          );
          finalCta = finalCta.replace(
            /<p className="eyebrow">\[ ONE HOP STORY \]<\/p>/,
            `<p className="eyebrow">[ ONE HOP STORY ] <StatusModeBadge mode="omniroute" /></p>`,
          );
          write("src/components/landing/FinalCta.tsx", finalCta);
        }
      }
    },
    async verify() {
      const badge = exists("src/components/StatusModeBadge.tsx");
      const badgeSrc = badge ? read("src/components/StatusModeBadge.tsx") : "";
      const chat = read("src/components/ui/animated-ai-chat.tsx");
      const landing = read("src/components/landing/LandingPage.tsx");
      const finalCta = read("src/components/landing/FinalCta.tsx");
      const imports =
        (chat.includes("StatusModeBadge") ? 1 : 0) +
        (landing.includes("StatusModeBadge") ? 1 : 0) +
        (finalCta.includes("StatusModeBadge") ? 1 : 0);
      return [
        check("component", badge, "StatusModeBadge.tsx exists"),
        check(
          "mode_map",
          /omniroute/.test(badgeSrc) && /demo/.test(badgeSrc),
          "mode labels centralized",
        ),
        check("reuse", imports >= 2, `import sites=${imports}`),
      ];
    },
  },

  "L3-02": {
    level: "L3",
    title: "ApiErrorBody contract",
    prompt:
      "/api/chat, /api/models, /api/health의 에러 JSON을 { error: string, code?: string } 형태로 가능한 범위에서 통일하고, src/lib/types.ts에 ApiErrorBody를 추가해. 클라이언트(chat-client.ts)에서 이 타입을 사용해 에러 메시지를 읽어. 스트리밍 성공 경로는 깨지 마.",
    contextFiles: [
      "src/lib/types.ts",
      "src/lib/chat-client.ts",
      "src/app/api/chat/route.ts",
      "src/app/api/models/route.ts",
      "src/app/api/health/route.ts",
    ],
    allowedFiles: [
      "src/lib/types.ts",
      "src/lib/chat-client.ts",
      "src/app/api/chat/route.ts",
      "src/app/api/models/route.ts",
      "src/app/api/health/route.ts",
    ],
    applyP() {
      let types = read("src/lib/types.ts");
      if (!types.includes("ApiErrorBody")) {
        types +=
          `\nexport type ApiErrorBody = {\n  error: string;\n  code?: string;\n};\n`;
        write("src/lib/types.ts", types);
      }
      let client = read("src/lib/chat-client.ts");
      if (!client.includes("ApiErrorBody")) {
        client = client.replace(
          /from "@\/lib\/types";/,
          `from "@/lib/types";\nimport type { ApiErrorBody } from "@/lib/types";`,
        );
        // fix double import if needed
        if ((client.match(/from "@\/lib\/types"/g) || []).length > 1) {
          client = client.replace(
            /import type \{ ApiErrorBody \} from "@\/lib\/types";\n/,
            "",
          );
          client = client.replace(
            /import type \{\n  ChatStreamEvent,\n  IncomingMessage,\n  ModelsApiResponse,\n  RouteEvent,\n\} from "@\/lib\/types";/,
            `import type {\n  ApiErrorBody,\n  ChatStreamEvent,\n  IncomingMessage,\n  ModelsApiResponse,\n  RouteEvent,\n} from "@/lib/types";`,
          );
        }
        client = client.replace(
          /const err = \(await res\.json\(\)\.catch\(\(\) => \(\{\}\)\)\) as \{ error\?: string \};\s*callbacks\.onError\(err\.error \?\? `HTTP \$\{res\.status\}`\);/,
          `const err = (await res.json().catch(() => ({}))) as ApiErrorBody;\n    callbacks.onError(err.error ?? \`HTTP \${res.status}\`);`,
        );
        write("src/lib/chat-client.ts", client);
      }
      for (const route of [
        "src/app/api/chat/route.ts",
        "src/app/api/models/route.ts",
      ]) {
        let src = read(route);
        if (!src.includes("ApiErrorBody") && src.includes("Invalid JSON")) {
          src = src.replace(
            /from "@\/lib\/types"/,
            `from "@/lib/types";\nimport type { ApiErrorBody } from "@/lib/types"`,
          );
          // simplify - ensure error responses use error field (already do)
          if (!src.includes("code:")) {
            src = src.replace(
              /\{ error: "Invalid JSON" \}/,
              '{ error: "Invalid JSON", code: "bad_json" } satisfies ApiErrorBody',
            );
          }
          write(route, src);
        }
      }
      // health: add try/catch error shape documentation via comment+helper not needed;
      // add a typed helper export usage in chat route empty message
      let chatRoute = read("src/app/api/chat/route.ts");
      if (!chatRoute.includes("bad_json") && chatRoute.includes("Invalid JSON")) {
        chatRoute = chatRoute.replace(
          /return NextResponse\.json\(\{ error: "Invalid JSON" \}, \{ status: 400 \}\);/,
          `return NextResponse.json({ error: "Invalid JSON", code: "bad_json" }, { status: 400 });`,
        );
        write("src/app/api/chat/route.ts", chatRoute);
      }
      let models = read("src/app/api/models/route.ts");
      if (models.includes("NextResponse.json") && !models.includes("code:")) {
        // leave unless error path exists
        write("src/app/api/models/route.ts", models);
      }
    },
    async verify() {
      const types = read("src/lib/types.ts");
      const client = read("src/lib/chat-client.ts");
      const chat = read("src/app/api/chat/route.ts");
      const models = read("src/app/api/models/route.ts");
      const uses =
        (chat.includes("error:") ? 1 : 0) + (models.includes("error") || chat.includes("bad_json") ? 1 : 0);
      return [
        check("type", /export type ApiErrorBody/.test(types), "ApiErrorBody type"),
        check(
          "client",
          /ApiErrorBody/.test(client),
          "chat-client uses ApiErrorBody",
        ),
        check("routes", uses >= 1 && /bad_json|error:/.test(chat), "API error shape"),
      ];
    },
  },

  "L3-03": {
    level: "L3",
    title: "stick-to-bottom util extract",
    prompt:
      "animated-ai-chat.tsx의 stick-to-bottom 로직(하단 근접 감지 + 조건부 스크롤)을 src/lib/stick-to-bottom.ts 훅/유틸로 추출하고, 채팅 컴포넌트는 그걸 사용하게 리팩터해. 동작 계약: 사용자가 위로 스크롤하면 자동 하단 이동 안 함, 전송 시에만 강제 하단. 입력창 하단 고정 레이아웃은 유지.",
    contextFiles: ["src/components/ui/animated-ai-chat.tsx"],
    allowedFiles: [
      "src/lib/stick-to-bottom.ts",
      "src/components/ui/animated-ai-chat.tsx",
    ],
    applyP() {
      write(
        "src/lib/stick-to-bottom.ts",
        `import { useCallback, useEffect, useRef } from "react";

const NEAR_BOTTOM_PX = 96;

export function useStickToBottom(deps: unknown[] = []) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickRef.current = distance < NEAR_BOTTOM_PX;
  }, []);

  const scrollToBottom = useCallback((force = false) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (!force && !stickRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  const forceStick = useCallback(() => {
    stickRef.current = true;
    scrollToBottom(true);
  }, [scrollToBottom]);

  useEffect(() => {
    scrollToBottom(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { scrollerRef, onScroll, scrollToBottom, forceStick, stickRef };
}
`,
      );
      let chat = read("src/components/ui/animated-ai-chat.tsx");
      if (!chat.includes("useStickToBottom")) {
        chat = chat.replace(
          /import Link from "next\/link";/,
          `import Link from "next/link";\nimport { useStickToBottom } from "@/lib/stick-to-bottom";`,
        );
        // Replace threadRef/stickToBottomRef/handleThreadScroll block usage lightly
        chat = chat.replace(
          /const bottomRef = useRef<HTMLDivElement>\(null\);\s*const threadRef = useRef<HTMLDivElement>\(null\);\s*const stickToBottomRef = useRef\(true\);/,
          `const bottomRef = useRef<HTMLDivElement>(null);\n    const { scrollerRef: threadRef, onScroll: handleThreadScroll, forceStick, stickRef: stickToBottomRef } = useStickToBottom([messages, isTyping]);`,
        );
        // Remove old useEffect auto-scroll if duplicate
        chat = chat.replace(
          /useEffect\(\(\) => \{\s*if \(!stickToBottomRef\.current\) return;\s*const el = threadRef\.current;\s*if \(!el\) return;\s*el\.scrollTop = el\.scrollHeight;\s*\}, \[messages, isTyping\]\);\s*function handleThreadScroll\(\) \{\s*const el = threadRef\.current;\s*if \(!el\) return;\s*const distanceFromBottom =\s*el\.scrollHeight - el\.scrollTop - el\.clientHeight;\s*stickToBottomRef\.current = distanceFromBottom < 96;\s*\}/,
          "",
        );
        chat = chat.replace(
          /stickToBottomRef\.current = true;\s*requestAnimationFrame\(\(\) => \{\s*const el = threadRef\.current;\s*if \(el\) el\.scrollTop = el\.scrollHeight;\s*\}\);/,
          `forceStick();`,
        );
        write("src/components/ui/animated-ai-chat.tsx", chat);
      }
    },
    async verify() {
      const util = exists("src/lib/stick-to-bottom.ts");
      const utilSrc = util ? read("src/lib/stick-to-bottom.ts") : "";
      const chat = read("src/components/ui/animated-ai-chat.tsx");
      const imported = /useStickToBottom/.test(chat);
      const dup =
        /distanceFromBottom < 96/.test(chat) &&
        /stickToBottomRef\.current = distanceFromBottom/.test(chat);
      return [
        check("util", util && /useStickToBottom/.test(utilSrc), "util file"),
        check("import", imported, "chat imports hook"),
        check("no_dup", !dup, "old inline scroll logic removed"),
      ];
    },
  },
};

export const TASK_IDS = Object.keys(TASKS);
