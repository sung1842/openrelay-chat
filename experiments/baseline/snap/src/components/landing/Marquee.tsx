"use client";

const PHRASE =
  "FREE-TIER RELAY · NEVER DROP A CONVERSATION · OMNIROUTE FALLBACK · CURSOR-FIRST · ";

export function Marquee() {
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        <span>{PHRASE.repeat(4)}</span>
        <span>{PHRASE.repeat(4)}</span>
      </div>
    </div>
  );
}
