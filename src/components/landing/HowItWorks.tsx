"use client";

import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Reveal } from "./Reveal";

const steps = [
  {
    label: "01",
    title: "메시지 전송",
    body: "Cursor-first 채팅 UI에서 평소처럼 질문합니다.",
  },
  {
    label: "02",
    title: "티어 감지",
    body: "한도·오류가 나면 OmniRoute가 다음 무료 모델로 넘깁니다.",
  },
  {
    label: "03",
    title: "로그로 확인",
    body: "Route log에 from → to와 이유가 남아 흐름이 투명합니다.",
  },
];

const sampleRoutes = [
  { from: "gemini-flash", to: "grok-free", why: "quota exhausted" },
  { from: "grok-free", to: "llama-demo", why: "timeout fallback" },
  { from: undefined, to: "omniroute-auto", why: "gateway online" },
];

export function HowItWorks() {
  return (
    <section id="flow" className="band band-flow">
      <span className="ghost-num" aria-hidden>
        02
      </span>
      <div className="section">
        <Reveal>
          <p className="eyebrow">[ HOW IT ROUTES ]</p>
          <h2 className="section-title">릴레이가 보이는 한 장면</h2>
          <p className="section-sub">
            제품의 핵심은 모델 이름이 아니라, 끊기지 않고 넘어가는 경로입니다.
          </p>
        </Reveal>

        <div className="flow-layout">
        <ol className="flow-steps">
          {steps.map((s, i) => (
            <Reveal key={s.label} as="li" delay={0.05 * i}>
              <span className="step-num">{s.label}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={0.12} className="route-panel">
          <SpotlightCard
            className="route-card"
            spotlightColor="rgba(45, 212, 191, 0.12)"
          >
            <div className="route-head">
              <span className="live-dot" />
              <span>Route log</span>
            </div>
            <ul>
              {sampleRoutes.map((r, i) => (
                <li key={i}>
                  <span className="route-path">
                    {r.from ? `${r.from} → ${r.to}` : r.to}
                  </span>
                  <span className="route-why">{r.why}</span>
                </li>
              ))}
            </ul>
          </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
