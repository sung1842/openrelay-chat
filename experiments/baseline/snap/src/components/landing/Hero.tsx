"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowSquareOut } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import KineticGrid from "@/components/ui/kinetic-grid";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";

const TITLE_LINES = [
  ["무료", "티어가", "끊겨도"],
  ["대화는", "이어집니다"],
];

export function Hero() {
  const reduce = useReducedMotion();
  const router = useRouter();

  return (
    <KineticGrid globalColor="emerald" className="hero">
      <div className="flex min-h-screen flex-col">
        <nav className="topnav">
          <a className="topnav-brand" href="#top">
            OpenRelay
          </a>
          <div className="topnav-links">
            <a href="#features">기능</a>
            <a href="#flow">라우팅</a>
            <Link href="/chat" className="topnav-cta">
              채팅 열기
            </Link>
          </div>
        </nav>

        <div className="hero-copy">
          <motion.p
            className="brand-mark"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            OpenRelay
          </motion.p>

          <h1
            className="hero-title"
            aria-label="무료 티어가 끊겨도 대화는 이어집니다"
          >
            {TITLE_LINES.map((line, li) => (
              <span key={li} className="hero-title-line">
                {line.map((word, wi) => {
                  const index = li * 3 + wi;
                  return (
                    <motion.span
                      key={`${li}-${wi}`}
                      className="hero-title-word"
                      initial={reduce ? false : { opacity: 0, y: 60 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.15 + index * 0.12,
                        duration: 0.8,
                        type: "spring",
                        stiffness: 100,
                      }}
                    >
                      {word}
                    </motion.span>
                  );
                })}
              </span>
            ))}
          </h1>

          <motion.p
            className="hero-sub"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            OmniRoute로 여러 무료 LLM을 자동 폴백하는 Cursor-first 릴레이 채팅.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={reduce ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
          >
            <LiquidMetalButton
              label="Start chatting"
              variant="chrome"
              width={168}
              onClick={() => router.push("/chat")}
            >
              Start chatting
              <ArrowRight size={16} weight="bold" aria-hidden />
            </LiquidMetalButton>
            <LiquidMetalButton
              label="OmniRoute"
              variant="dark"
              width={152}
              onClick={() =>
                window.open("https://omniroute.online/", "_blank", "noreferrer")
              }
            >
              OmniRoute
              <ArrowSquareOut size={14} weight="bold" aria-hidden />
            </LiquidMetalButton>
          </motion.div>

          <motion.p
            className="hero-hint"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            커서를 움직이고, 아무 곳이나 클릭해 보세요.
          </motion.p>
        </div>
      </div>
    </KineticGrid>
  );
}
