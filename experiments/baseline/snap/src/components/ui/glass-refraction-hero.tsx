"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * 21st.dev — GlassRefractionHero by dhileepkumargm
 * (https://21st.dev/@dhileepkumargm/components/glass-refraction-hero)
 * Adapted for OpenRelay: motion/react runtime, emerald relay palette,
 * reduced-motion support. Structure (blobs, glass strips, staggered
 * gradient title, CTA pair) follows the original component.
 */

interface GlassRefractionHeroProps {
  title?: string;
  description?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  children?: React.ReactNode;
}

type BlobConfig = {
  key: string;
  style: React.CSSProperties;
  animate: { x: number[]; y: number[]; scale: number[] };
  duration: number;
};

const BLOBS: BlobConfig[] = [
  {
    key: "a",
    style: {
      width: "min(600px, 40vw)",
      height: "min(600px, 40vw)",
      left: "calc(-91px + 5vw)",
      top: "calc(438px - 10vh)",
      background:
        "radial-gradient(circle, #22c55e 0%, #22c55e 50%, #15803d 100%)",
      filter: "blur(150px)",
      opacity: 0.55,
    },
    animate: {
      x: [0, 50, 100, 50, 0],
      y: [0, -80, 0, 80, 0],
      scale: [1, 1.2, 1.4, 1.2, 1],
    },
    duration: 28,
  },
  {
    key: "b",
    style: {
      width: "min(600px, 40vw)",
      height: "min(600px, 40vw)",
      left: "calc(430px - 5vw)",
      top: "calc(609px - 20vh)",
      background:
        "radial-gradient(circle, #0f766e 0%, #0f766e 50%, #134e4a 100%)",
      filter: "blur(150px)",
      opacity: 0.5,
    },
    animate: {
      x: [0, -60, -120, -60, 0],
      y: [0, 90, 0, -90, 0],
      scale: [1, 1.3, 1.5, 1.3, 1],
    },
    duration: 32,
  },
  {
    key: "c",
    style: {
      width: "min(600px, 40vw)",
      height: "min(600px, 40vw)",
      left: "calc(900px - 15vw)",
      top: "calc(651px - 20vh)",
      background:
        "radial-gradient(circle, #2dd4bf 0%, #2dd4bf 50%, #0e7490 100%)",
      filter: "blur(150px)",
      opacity: 0.45,
    },
    animate: {
      x: [0, 70, 140, 70, 0],
      y: [0, -100, 0, 100, 0],
      scale: [1, 1.25, 1.45, 1.25, 1],
    },
    duration: 30,
  },
  {
    key: "d",
    style: {
      width: "min(600px, 40vw)",
      height: "min(600px, 40vw)",
      right: "calc(-200px + 10vw)",
      top: "calc(329px - 10vh)",
      background:
        "radial-gradient(circle, #34d399 0%, #34d399 50%, #065f46 100%)",
      filter: "blur(150px)",
      opacity: 0.5,
    },
    animate: {
      x: [0, -80, -160, -80, 0],
      y: [0, 110, 0, -110, 0],
      scale: [1, 1.35, 1.5, 1.35, 1],
    },
    duration: 26,
  },
];

export function GlassRefractionHero({
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
  children,
}: GlassRefractionHeroProps) {
  const reduce = useReducedMotion();
  const titleWords = title?.split(" ") || [];

  return (
    <section
      className={cn(
        "relative w-full min-h-screen flex items-center justify-center overflow-hidden",
        className,
      )}
      style={{ background: "#04080f" }}
      role="banner"
      aria-label="Hero section"
    >
      {/* Gradient blobs background (original: 4 blue blobs + center pulse) */}
      <div className="absolute inset-0" aria-hidden="true">
        {BLOBS.map((b) => (
          <motion.div
            key={b.key}
            className="absolute rounded-full"
            style={b.style}
            animate={reduce ? undefined : b.animate}
            transition={
              reduce
                ? undefined
                : { duration: b.duration, repeat: Infinity, ease: "easeInOut" }
            }
          />
        ))}

        <motion.div
          className="absolute rounded-full"
          style={{
            width: "min(400px, 30vw)",
            height: "min(400px, 30vw)",
            left: "50%",
            top: "50%",
            background:
              "radial-gradient(circle, rgba(52, 211, 153, 0.4) 0%, rgba(45, 212, 191, 0.2) 100%)",
            filter: "blur(120px)",
            transform: "translate(-50%, -50%)",
          }}
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 40, 80, 40, 0],
                  y: [0, -60, 0, 60, 0],
                  scale: [1, 1.3, 1.6, 1.3, 1],
                  opacity: [0.3, 0.5, 0.7, 0.5, 0.3],
                }
          }
          transition={
            reduce
              ? undefined
              : { duration: 24, repeat: Infinity, ease: "easeInOut" }
          }
        />
      </div>

      {/* Vertical glass strips overlay (original: 18 strips, blend overlay) */}
      <div
        className="absolute inset-0 flex flex-row items-center pointer-events-none"
        aria-hidden="true"
      >
        {Array.from({ length: 18 }).map((_, index) => (
          <motion.div
            key={index}
            className="h-full flex-shrink-0"
            style={{
              width: "calc(100vw / 18)",
              minWidth: "60px",
              maxWidth: "100px",
              background:
                "linear-gradient(90deg, rgba(217, 217, 217, 0) 0%, rgba(0, 0, 0, 0.7) 76%, rgba(255, 255, 255, 0.3) 100%)",
              mixBlendMode: "overlay",
            }}
            initial={reduce ? false : { opacity: 0 }}
            animate={reduce ? undefined : { opacity: [0.4, 0.7, 0.4] }}
            transition={
              reduce
                ? undefined
                : {
                    duration: 4,
                    delay: index * 0.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
          />
        ))}
      </div>

      {/* Content layer — children override, per original API */}
      {children ? (
        <div className="relative z-10 w-full min-h-screen flex flex-col">
          {children}
        </div>
      ) : (
        <div className="relative z-10 container mx-auto px-4 md:px-6 text-center">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="max-w-5xl mx-auto"
          >
            {title && (
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-bold mb-8 tracking-tight">
                {titleWords.map((word, wordIndex) => (
                  <motion.span
                    key={wordIndex}
                    className="inline-block mr-4 last:mr-0 mb-2"
                    initial={reduce ? false : { opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: wordIndex * 0.15,
                      duration: 0.8,
                      type: "spring",
                      stiffness: 100,
                    }}
                  >
                    <span
                      className="text-transparent bg-clip-text"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, #f8fafc 0%, #86efac 50%, #2dd4bf 100%)",
                        textShadow: "0 0 40px rgba(34, 197, 94, 0.5)",
                      }}
                    >
                      {word}
                    </span>
                  </motion.span>
                ))}
              </h1>
            )}

            {description && (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="text-lg sm:text-xl md:text-2xl mb-10 max-w-3xl mx-auto leading-relaxed"
                style={{
                  color: "#a7f3d0",
                  textShadow: "0 0 20px rgba(52, 211, 153, 0.3)",
                }}
              >
                {description}
              </motion.p>
            )}

            {(primaryAction || secondaryAction) && (
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              >
                {primaryAction && (
                  <button
                    onClick={primaryAction.onClick}
                    className="px-8 py-4 text-base sm:text-lg font-semibold rounded-full bg-emerald-500 text-emerald-950 hover:bg-emerald-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-black"
                    style={{
                      boxShadow:
                        "0 0 30px rgba(34, 197, 94, 0.5), 0 10px 20px rgba(0, 0, 0, 0.5)",
                    }}
                    aria-label={primaryAction.label}
                  >
                    {primaryAction.label}
                  </button>
                )}

                {secondaryAction && (
                  <button
                    onClick={secondaryAction.onClick}
                    className="px-8 py-4 text-base sm:text-lg font-semibold rounded-full bg-transparent text-emerald-300 border-2 border-emerald-500 hover:bg-emerald-500/20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-black"
                    style={{
                      boxShadow: "0 0 20px rgba(52, 211, 153, 0.3)",
                    }}
                    aria-label={secondaryAction.label}
                  >
                    {secondaryAction.label}
                  </button>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </section>
  );
}

export default GlassRefractionHero;
