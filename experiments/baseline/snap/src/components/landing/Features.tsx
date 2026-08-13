"use client";

import { CircularCarousel } from "@/components/ui/circular-carousel";
import { Reveal } from "./Reveal";

const items = [
  {
    id: "routing",
    title: "자동 모델 라우팅",
    description: "한 화면에서 여러 무료 티어를 넘나들며 응답을 이어 받습니다.",
    tag: "Routing",
  },
  {
    id: "fallback",
    title: "폴백이 보이는 UX",
    description: "어느 모델로 넘어갔는지 Route log로 바로 확인할 수 있습니다.",
    tag: "Failover",
  },
  {
    id: "omniroute",
    title: "OmniRoute 연동",
    description:
      "로컬 게이트웨이가 켜져 있으면 실제 라우팅, 없으면 데모로 검증합니다.",
    tag: "Gateway",
  },
  {
    id: "keyless",
    title: "키 없이 시작",
    description:
      "데모 모드로 연속 대화 UX를 먼저 체험하고, 준비가 되면 연결하세요.",
    tag: "Demo",
  },
  {
    id: "log",
    title: "투명한 Route log",
    description: "from → to 경로와 전환 이유가 실시간으로 쌓입니다.",
    tag: "Observability",
  },
  {
    id: "cursor",
    title: "Cursor-first",
    description: "Cursor 워크플로에 맞춘 미니멀 채팅 인터페이스입니다.",
    tag: "Workflow",
  },
];

export function Features() {
  return (
    <section id="features" className="band band-features">
      <span className="ghost-num" aria-hidden>
        01
      </span>
      <div className="section">
        <Reveal>
          <p className="eyebrow">[ WHAT IT DOES ]</p>
          <h2 className="section-title">심플한 도구, 끊기지 않는 대화</h2>
          <p className="section-sub">
            화려한 장식 대신, 라우팅·폴백·연결 상태만 분명하게 보여 줍니다.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <CircularCarousel items={items} className="feature-carousel" />
        </Reveal>
      </div>
    </section>
  );
}
