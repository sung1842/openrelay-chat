# GPT 딥리서치용 — 바로 붙여넣기 프롬프트

아래 **PROMPT 시작 ~ PROMPT 끝** 전체를 GPT 딥리서치(심층 리서치)에 붙여넣으세요.  
가능하면 함께 첨부:

1. `experiments/suite/REPORT_PACKET.md` (필수)
2. `experiments/results.jsonl` (권장)
3. `experiments/coding-relay-eval.md` (방법론 원문, 선택)

---

## PROMPT 시작

당신은 소프트웨어 엔지니어링·LLM 코딩 에이전트·모델 라우팅 분야를 다루는 시니어 리서치 애널리스트입니다. **딥리서치/심층 리서치 모드**로 작성하세요. 수치·성공/실패는 첨부된 empirical packet 밖의 값을 지어내지 마세요. 없는 값은 “unavailable”로 표기하고 어떤 추가 실험이 필요한지만 제안하세요.

### 연구 질문
유료 모델 소진 이후 **무료 티어 멀티모델 릴레이 채팅**이 **코딩/소프트웨어 엔지니어링 작업**에서 실효가 있는가? 강한 베이스라인 대비 **과제 성공률·일관성(consistency)** 이 얼마나 떨어지는가? 특히 L1(로컬 수정) / L2(패턴 준수 기능) / L3(다파일 일관성)에서 차이가 어떻게 갈리는가?

### 프로젝트 맥락
- 제품: **OpenRelay** — Cursor-first 채팅 UI + 로컬 OmniRoute 게이트웨이. 무료 LLM 티어 자동 폴백, 오프라인 시 demo failover.
- 제품의 기존 주장: “무료 티어가 끊겨도 대화는 이어진다” (**continuity**).
- 이번 연구가 검증하는 주장: continuity ≠ coding viability.
- 가설 **H1**: Free-relay(F)와 Paid→Free hop(H)는 Paid/strong baseline(P) 대비 코딩 과제 성공률·일관성이 유의미하게 낮으며, L2–L3에서 격차가 더 크다.
- 가설 **H0**: 조건 간 실질적 차이 없음.
- 개인 프로젝트 제약: 사용자 체감(Perceived continuity) 실험은 없음. **개발자 과제 기반 자동 평가만** 수행.

### 실험 설계 (방법론 사실로 취급)
**조건**
- **P**: 유료/고성능 IDE 에이전트 **천장(upper bound) 프록시** — curated strong-agent patch. 벤더 블라인드 A/B가 아님을 반드시 명시.
- **F**: OpenRelay `POST /api/chat` + free-tier 지향 모델(`antigravity/gemini-2.5-flash`)이 `### FILE:` 전체 파일 패치를 반환 → 적용 후 자동 검증 + `npm run build`.
- **H**: 의도적 불완전/오답 stub(paid-phase) 후 동일 free 모델이 완성. hop 메타데이터 기록.

**과제 n=10 (OpenRelay 레포)**
- L1: L1-01 health `uptimeSec`; L1-02 Marquee 문구; L1-03 chat empty subtitle; L1-04 GLM quality hint
- L2: L2-01 health `chainTop`; L2-02 route-log hops badge; L2-03 HowItWorks sample route
- L3: L3-01 shared StatusModeBadge; L3-02 ApiErrorBody; L3-03 stick-to-bottom util extract

**메트릭**
- 주지표: PASS 성공률 (PARTIAL은 별도 soft-success로도 보고)
- consistency_breaks, Δ(P−F), Δ(P−H), 레벨별 성공률, H hop 분석
- 실패 taxonomy: fetch/harness 실패, FILE 블록 미출력, 잘못된 편집, 범위 초과, 빌드 실패

### 실증 결과 요약 (packet과 교차검증)
모델 픽:
- paid pick: `antigravity/claude-opus-4-6-thinking` (H의 model_start로 기록; P는 patch proxy)
- free pick: `antigravity/gemini-2.5-flash`

전체 (PASS only):
- **P**: 10/10 (100%), avg breaks 0.00
- **F**: 8/10 (80%), avg breaks 0.00
- **H**: 10/10 (100%), avg breaks 0.00

레벨별 PASS:
- L1: P 4/4, F 3/4, H 4/4
- L2: P 3/3, F 3/3, H 3/3
- L3: P 3/3, F 2/3, H 3/3

과제 매트릭스:
| Task | P | F | H |
|---|---|---|---|
| L1-01 | PASS | FAIL | PASS |
| L1-02 | PASS | PASS | PASS |
| L1-03 | PASS | PASS | PASS |
| L1-04 | PASS | PASS | PASS |
| L2-01 | PASS | PASS | PASS |
| L2-02 | PASS | PASS | PASS |
| L2-03 | PASS | PASS | PASS |
| L3-01 | PASS | PASS | PASS |
| L3-02 | PASS | PASS | PASS |
| L3-03 | PASS | FAIL | PASS |

비-PASS 상세:
- **L1-01 / F = FAIL**: `notes=agent_error: fetch failed`, files_changed=[], type check fail. (API 일시 실패/하네스 이슈 가능성 — 코딩 능력 실패와 분리해 해석)
- **L3-03 / F = FAIL**: files 적용 2개, verify checks는 util/import/no_dup 모두 ok였으나 **build=fail**로 최종 FAIL. (생성 코드가 타입/빌드를 깨뜨린 케이스로 분류)

방법론 위협:
- P는 curated patch라 ceiling bias → F/H를 “절대 실력”이 아니라 “ceiling 대비 상대 성능”으로 해석
- 과제가 단일 레포·자동 채점 가능한 범위로 한정됨 (대규모 리팩터/모호한 제품 요구는 미포함)
- Free 모델이 OmniRoute의 `gemini-2.5-flash`로, 최약 free 티어(pollinations 등)보다 강할 수 있음
- H는 “대화 중 실제 quota 소진”이 아니라 stub→free completion 시뮬레이션
- Perceived continuity / 인간 평가 없음

상세 JSONL·체크 결과는 첨부 `REPORT_PACKET.md` / `results.jsonl`을 근거로 사용하세요.

### 보고서 요구사항
**한국어**로 작성 (용어는 영어 병기 가능). 분량 약 3,500–6,000자 이상이 아니라 **심층 리포트 수준(섹션 완결, 표 포함)**.

필수 구조:
1. 제목 + 초록
2. Executive takeaway (불릿 ≤5)
3. Background & related work (실제 출처 인용, 신뢰도 표기)
4. Hypotheses
5. Methods (P proxy 한계  Explicit)
6. Results (전체/레벨/과제 매트릭스/실패 taxonomy; 분모·분자 명시)
7. Analysis (H1 지지/기각, F vs H, 개발자 비용절감 관점)
8. Threats to validity
9. Product implications — 아래 중 **하나**를 데이터로 선택:
   - A) 탐색·초안용 continuity layer
   - B) L1 응급 패치 degraded mode
   - C) 코딩 대체 가능
10. Recommendations + 후속 실험 (memory plugin arm, 더 약한 free 모델 arm, 실제 quota hop)
11. Appendix: 재현 명령 `node experiments/suite/suite-run.mjs`, `node experiments/suite/build-report-packet.mjs`
12. 마지막 섹션: “이제 그만해야 할 주장” vs “아직 지지되는 주장”

### 분석 규칙 (필수)
- continuity와 coding success를 분리
- 유의성 과시 금지; n=10×3=30 cell이므로 p-value/“통계적으로 유의” 표현 금지. 효과는 **percentage-point gap**으로만
- **민감도 분석 필수**:
  1) Intent-to-treat: 전체 F 8/10
  2) Coding-capable subset: FILE 패치가 실제로 적용된 F만 (L1-01 제외 → F 8/9 ≈ 88.9%; 실패는 L3-03 build만)
  3) Δ(P−F): ITT = 20pp; coding-capable ≈ 11.1pp
- L1-01 F의 `fetch failed`는 harness/infra failure로 분리; L3-03 F는 semantic checks ok + build fail → **false-green verify risk**로 논의
- H가 F보다 나은 이유 가설: stub이 부분 컨텍스트/파일 경계를 제공했을 가능성 (데이터로 과신 금지)
- P=100%를 “유료 모델의 절대 실력”으로 과장하지 말 것 (ceiling proxy)
- Related work는 실제 출처만 (SWE-bench, LiveCodeBench, agent routing/failover, free-tier LLM coding 등). 가짜 DOI/링크 금지. 불확실하면 “관련 문헌 범주만 서술”
- 표는 Results에 최소 3개: (1) 조건별 성공률 (2) 레벨×조건 (3) 과제 매트릭스
- 제품 함의는 A/B/C 중 **하나를 고르고** 왜 다른 둘을 기각했는지 1문단
- 마지막에 1인 개발자가 바로 쓸 **결정 문장** 1개 (예: “무료 릴레이는 L1–L2 응급 패치용으로 쓰고, L3 리팩터는 유료/강한 에이전트로”)

### 출력 품질 바
- 한국어 본문, 전문 용어는 영어 병기
- 과장·마케팅 톤 금지; 연구 노트 톤
- 첨부 packet과 숫자 불일치 시 packet을 우선하고 불일치를 명시
- “완벽한 보고서” 기준: 독자가 재현 명령만으로 동일 매트릭스를 돌릴 수 있고, H1 지지 강도를 과장 없이 말할 수 있어야 함

## PROMPT 끝
