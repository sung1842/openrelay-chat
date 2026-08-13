"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Path, Lightning, WaveSine } from "@phosphor-icons/react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Reveal } from "./Reveal";

const HOPS = [
  { from: "gemini-flash", to: "grok-free", why: "quota exhausted" },
  { from: "grok-free", to: "llama-demo", why: "timeout fallback" },
  { from: "llama-demo", to: "relay-stable", why: "conversation continues" },
];

export function FinalCta() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const orbY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [80, -80]);
  const panelsY = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [0, 0] : [120, -40],
  );
  const panelsScale = useTransform(
    scrollYProgress,
    [0.1, 0.55],
    reduce ? [1, 1] : [0.92, 1.04],
  );
  const glowOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.7],
    reduce ? [0.4, 0.4, 0.4] : [0.15, 0.7, 0.35],
  );

  return (
    <section ref={sectionRef} className="band band-cta cta-cinema">
      <span className="ghost-num" aria-hidden>
        03
      </span>

      <motion.div className="cta-orb-wrap" style={{ y: orbY }} aria-hidden>
        <Image
          src="/landing/cta-relay-orb.png"
          alt=""
          fill
          sizes="100vw"
          className="cta-orb-img"
          priority={false}
        />
        <motion.div className="cta-orb-glow" style={{ opacity: glowOpacity }} />
      </motion.div>

      <div className="section final-cta">
        <div className="cta-cinema-grid">
          <div className="cta-cinema-copy">
            <Reveal>
              <p className="eyebrow">[ ONE HOP STORY ]</p>
              <h2 className="section-title cta-cinema-title">
                끊기는 순간이
                <br />
                다음 경로를 엽니다
              </h2>
              <p className="section-sub">
                채팅 화면으로 바로 들어가는 대신, 무료 티어가 넘어가는 한 장면을
                먼저 따라가 보세요. 경로·이유·연속성이 한 호흡으로 보입니다.
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <ul className="cta-hop-list">
                {HOPS.map((hop, i) => (
                  <motion.li
                    key={hop.to}
                    className="cta-hop-item"
                    initial={reduce ? false : { opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                      delay: 0.15 + i * 0.14,
                      duration: 0.55,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <span className="cta-hop-idx">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="cta-hop-path">
                        {hop.from} → {hop.to}
                      </p>
                      <p className="cta-hop-why">{hop.why}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.22}>
              <div className="cta-cinema-actions">
                <button
                  type="button"
                  className="cta-replay-btn"
                  onClick={() => router.push("/chat")}
                >
                  <Lightning size={18} weight="fill" aria-hidden />
                  Replay a free-tier hop
                  <ArrowRight size={16} weight="bold" aria-hidden />
                </button>
                <a href="#flow" className="cta-secondary-link">
                  <Path size={16} weight="bold" aria-hidden />
                  라우팅 장면으로
                </a>
              </div>
            </Reveal>
          </div>

          <motion.div
            className="cta-cinema-visual"
            style={{ y: panelsY, scale: panelsScale }}
          >
            <Reveal delay={0.08} className="cta-panels-frame">
              <Image
                src="/landing/cta-hop-panels.png"
                alt="Free-tier models hopping across frosted glass panels"
                width={1280}
                height={720}
                className="cta-panels-img"
              />
              <div className="cta-panels-caption">
                <WaveSine size={16} weight="bold" aria-hidden />
                <span>Live failover · glass route trail</span>
              </div>
            </Reveal>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
