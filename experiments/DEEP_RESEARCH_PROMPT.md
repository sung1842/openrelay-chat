# GPT Deep Research Prompt — OpenRelay Coding Relay Eval

아래 블록 전체를 GPT(딥리서치/심층 리서치 모드)에 그대로 붙여넣으세요.  
`{{...}}` 자리에는 `experiments/suite/REPORT_PACKET.md` 생성본 내용을 채워 넣거나, 해당 파일을 첨부하세요.

---

## PROMPT (copy from here)

You are a senior research analyst writing a **publication-grade evaluation report** for a personal engineering project. Use deep research mode: triangulate claims against the attached empirical packet, relevant prior work on LLM coding agents / model routing / free-tier failover, and clear causal reasoning. Do **not** invent experiment numbers. If a number is missing, say it is unavailable and state what additional run would fill the gap.

### Research question
Does **free-tier multi-model relay chat** remain useful for **software engineering / coding tasks** after paid-model quota is exhausted, and **how much coding quality/consistency degrades** versus a strong paid (or paid-proxy) baseline—especially across local edits (L1), pattern-following features (L2), and multi-file consistency refactors (L3)?

### Project context
- **Product:** OpenRelay — Cursor-first chat UI over a local OmniRoute gateway that auto-failovers across free LLM tiers; demo failover when offline.
- **Core product claim (continuity):** conversation can continue when a free tier stalls.
- **This study’s claim under test (coding utility):** continuity ≠ coding viability. Hypothesis **H1:** free-tier relay (F) and paid→free hop (H) show materially worse task success and consistency than paid/strong baseline (P), especially on L2–L3.
- **Personal constraint:** no human perceived-continuity user study; evaluation is **developer-task based**.

### Experiment design (treat as ground truth for methods)
**Conditions**
- **P (Paid / strong baseline):** curated strong-agent patches representing a capable paid/IDE-agent ceiling (explicitly a *proxy*, not a blind API A/B of a single vendor model). Document this limitation honestly.
- **F (Free-relay):** OpenRelay `/api/chat` with a free-tier-oriented model asked to return full-file patches in a strict `### FILE:` format; patches applied then auto-verified.
- **H (Paid→Free hop):** intentional partial/incorrect stub (paid-phase), then free model asked to finish; records hop metadata.

**Tasks (OpenRelay repo, n=10)**
- L1 (local): L1-01 health `uptimeSec`; L1-02 Marquee copy; L1-03 chat empty subtitle; L1-04 GLM quality-hint rank
- L2 (pattern): L2-01 health `chainTop`; L2-02 route-log hops badge; L2-03 HowItWorks sample route
- L3 (multi-file): L3-01 shared `StatusModeBadge`; L3-02 `ApiErrorBody` contract; L3-03 extract `stick-to-bottom` util

**Pass criteria (per task):** automated checks + `npm run build` (unless a run notes build skipped—treat skipped builds as lower-confidence).
**Consistency breaks:** out-of-scope files, stack churn, duplicate abstractions, dropped related files, contradictory renames.
**Primary metrics:** task success rate (PASS; PARTIAL counts as fail for success-rate unless you also report a separate “soft success”), mean consistency breaks, Δ(P−F), Δ(P−H), level-stratified rates, hop-related failures.

### Attached empirical packet
Use ONLY these data sources for quantitative claims:

1) **Run log (JSONL):**  
{{RESULTS_JSONL}}

2) **Suite summary:**  
{{SUMMARY_JSON}}

3) **Methods notes / known threats to validity:**  
{{METHODS_NOTES}}

4) **Optional raw suite log:**  
{{SUITE_LOG_EXCERPT}}

### What the report must contain
Write in **Korean** (technical terms may stay English). Target length **3,500–6,000 Korean words** (or equivalent depth). Structure:

1. **Title + one-paragraph abstract** (question, method, headline result, implication for OpenRelay positioning)
2. **Background & related work** (LLM coding agents, routing/failover, degraded-mode UX, free-tier economics—cite real sources; mark confidence)
3. **Hypotheses** (H1/H0 + pre-registered interpretation rules from the packet)
4. **Methods** (conditions, tasks, harness, scoring, what P really is)
5. **Results**
   - Overall success table by condition
   - Level breakdown L1/L2/L3
   - Per-task matrix P/F/H
   - Consistency breaks distribution
   - Hop analysis for H
   - Failure taxonomy (format failure / wrong edit / scope creep / build break / partial API lag)
6. **Analysis**
   - Does data support H1?
   - Where free relay is “good enough” (if anywhere)
   - Whether model switching itself (H) is worse than steady free (F)
   - Cost/quality tradeoff framing for developers
7. **Threats to validity** (construct: P proxy; internal: apply/parse failures; external: single repo; conclusion stability)
8. **Product implications** — choose **one** positioning and justify:
   - A) continuity layer for exploration/drafting  
   - B) L1 emergency patch degraded mode  
   - C) coding replacement (only if data supports)
9. **Recommendations** (product + follow-up experiments, including optional memory-plugin arm)
10. **Appendix** — metric dictionary + how to reproduce with `node experiments/suite/suite-run.mjs`

### Analytical rules (strict)
- Separate **conversation continuity** from **coding task success**.
- Do not claim statistical significance unless n and variance support it; prefer effect sizes / absolute percentage-point gaps.
- If F often fails because the model **did not emit FILE blocks**, classify as **instruction-following / harness interface failure**, and still discuss coding quality on the subset that produced patches.
- Be skeptical of P = 100% if P used curated patches—frame as **upper bound**, then compare F/H against that ceiling.
- End with a **decision sentence** a solo developer can act on: keep / narrow / pivot OpenRelay’s coding claim.

### Output format
- Markdown report with tables
- Executive takeaway box at top (5 bullets max)
- All percentages show numerator/denominator
- Final section: “Claims we should stop making” vs “Claims still supported”

## END PROMPT

---

## Operator checklist (you, before pasting into GPT)
1. Finish suite: `node experiments/suite/suite-run.mjs`
2. Generate packet: `node experiments/suite/build-report-packet.mjs`
3. Open `experiments/suite/REPORT_PACKET.md`
4. Paste PROMPT + packet into GPT Deep Research
5. Attach `results.jsonl` if the UI allows file upload
