"use client";

import { Features } from "./Features";
import { FinalCta } from "./FinalCta";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Marquee } from "./Marquee";

export function LandingPage() {
  return (
    <div id="top" className="landing">
      <Hero />
      <Marquee />
      <main>
        <Features />
        <HowItWorks />
        <FinalCta />
      </main>
      <footer className="site-footer">
        <p className="footer-wordmark" aria-hidden>
          OpenRelay
        </p>
        <div className="footer-row">
          <p>
            <span className="footer-brand">OpenRelay</span>
            <span className="footer-sep">·</span>
            Free-tier relay chat · Cursor-first
          </p>
          <p className="footer-note">
            21st components · Motion · UI UX Pro Max
          </p>
        </div>
      </footer>
    </div>
  );
}
