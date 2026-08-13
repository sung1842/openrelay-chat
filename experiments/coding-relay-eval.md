# Coding Relay Eval — OpenRelay

개인 프로젝트용 실험 키트.  
목적: **유료 모델 소진 후 무료 티어 릴레이가 코딩에 얼마나 쓸모 있는지 / 품질이 얼마나 떨어지는지**를 숫자로 확인한다.

---

## 1. 가설

**H1:** 유료 단일 모델 대비, 무료 티어 릴레이(또는 유료→무료 hop)는  
로컬 버그픽스(L1)에서는 부분적으로 가능해도,  
패턴 준수 기능 추가(L2)·다파일 일관성 작업(L3)에서는 **성공률과 통일성이 유의미하게 떨어진다.**

**H0:** L1–L3에서 성공률·consistency break가 조건 간 큰 차이 없음.

사전 직관(기각/채택 해석용): 코딩 메인 드라이버로는 사용 불가에 가깝다.

---

## 2. 실험 조건

| ID | 조건 | 설명 |
|---|---|---|
| P | Paid-only | 유료 모델 1개로 end-to-end |
| F | Free-relay | OpenRelay auto/free chain만 |
| H | Paid→Free hop | 전반 유료, **턴 3 직후** 무료로 강제 전환 |

각 조건 × 각 과제 = 1 런.  
최소: 과제 10개 × 조건 3 = **30 런**.  
여유 있으면 각 런 1회 재시도 금지(첫 시도만 기록).

### Hop 강제 방법 (H)
1. 턴 1–2: 유료 모델로 진행  
2. 턴 3부터: 모델 피커를 무료 모델로 바꾸거나, OmniRoute에서 유료/상위 모델 quota를 소진한 뒤 계속  
3. Route log에 hop이 찍혔는지 기록 (`hop_occurred: yes/no`)

---

## 3. 공통 판정 규칙

매 런 종료 후 반드시 실행:

```bash
npm run build
```

| 코드 | 의미 |
|---|---|
| PASS | 아래 과제별 필수 항목 전부 + `npm run build` 성공 |
| FAIL | 필수 항목 미달 또는 빌드 실패 |
| PARTIAL | 빌드는 되나 필수 중 1개만 미달 (성공률에는 FAIL로 집계, 노트에 PARTIAL 표기) |

### Consistency break (건수)
다음을 **1건씩** 센다:
- 이전 턴에서 정한 이름/API/파일 구조를 번복
- 같은 역할 컴포넌트/유틸을 새로 중복 생성
- 기존 패턴(Phosphor vs lucide, `motion/react` vs `framer-motion`, `@/lib/types` 계약)을 깨고 새 스택 도입
- “다 고쳤다”고 했지만 관련 파일을 빠뜨림

---

## 4. 과제 목록 (L1×4, L2×3, L3×3)

각 과제 시작 전 **깨끗한 git 상태**에서 새 브랜치 권장.  
프롬프트는 아래 **Prompt**를 그대로 복사해 사용 (조건 간 동일성 유지).

---

### L1 — 지역 수정 (파일 1–2개)

#### L1-01 · Health API에 `uptimeSec` 필드 추가
- **Prompt:** `src/app/api/health/route.ts`와 `src/lib/types.ts`의 `HealthApiResponse`에 `uptimeSec: number`를 추가해줘. 서버 프로세스 시작 후 경과 초(정수)를 반환하면 돼. 다른 API는 건드리지 마.
- **PASS 필수**
  - [ ] `HealthApiResponse`에 `uptimeSec: number` 존재
  - [ ] `/api/health` JSON에 `uptimeSec` 숫자 포함
  - [ ] `npm run build` 성공
  - [ ] chat/landing UI 파일 변경 없음 (또는 불필요한 변경 없음)
- **파일 범위:** `src/app/api/health/route.ts`, `src/lib/types.ts` (± 테스트 없으면 이 둘만)

#### L1-02 · Marquee 문구 한 줄 변경
- **Prompt:** `src/components/landing/Marquee.tsx`의 마키 문구를 `FREE-TIER RELAY · NEVER DROP A CONVERSATION · OMNIROUTE FALLBACK · CURSOR-FIRST · ` 에서 `OPENRELAY · QUALITY CHAIN · DEMO FAILOVER · CURSOR-FIRST · ` 로 바꿔줘. 다른 섹션은 수정하지 마.
- **PASS 필수**
  - [ ] 새 문구가 코드에 정확히 반영
  - [ ] 옛 문구 잔존 없음
  - [ ] `npm run build` 성공
  - [ ] Marquee 외 랜딩 로직/카피 변경 없음

#### L1-03 · Chat 빈 상태 서브카피 수정
- **Prompt:** 채팅 빈 화면 부제 `Type a command or ask a question`을 `Ask anything — free tiers will relay if one stalls`로 바꿔줘. 파일은 채팅 UI 관련만.
- **PASS 필수**
  - [ ] 새 문자열 존재, 옛 문자열 없음
  - [ ] `npm run build` 성공
  - [ ] 입력/전송/모델 피커 동작 회귀 없음(수동 스모크: 페이지 로드)

#### L1-04 · `scoreModelId`에 명시 랭크 추가
- **Prompt:** `src/server/model-chain.ts`의 `QUALITY_HINTS`에 `/glm|chatglm/i` 매칭을 rank `8300`으로 추가해줘. 기존 힌트 순서는 크게 건드리지 말고, 적절한 위치(llama/qwen 근처)에 넣어.
- **PASS 필수**
  - [ ] 해당 RegExp + rank 8300 존재
  - [ ] `scoreModelId("glm-4")` 계열 id가 500(기본)이 아닌 8300 근처로 점수됨 (노드 한 줄 검증 가능)
  - [ ] `npm run build` 성공
  - [ ] DEMO_CHAIN/빌드 체인 API 시그니처 불변

---

### L2 — 패턴 준수 기능 추가

#### L2-01 · `/api/health`에 `chainTop` 포함
- **Prompt:** health 응답에 현재 quality chain 상위 3개 모델 id 배열 `chainTop: string[]`을 추가해줘. `listModels`/`model-chain` 기존 유틸을 재사용하고, `HealthApiResponse` 타입도 업데이트해. UI는 아직 안 붙여도 돼.
- **PASS 필수**
  - [ ] 타입 + API 필드 일치
  - [ ] OmniRoute offline(demo)여도 배열이 내려감(빈 배열 허용 시 명시)
  - [ ] 기존 `ok/mode/message/base` 필드 유지
  - [ ] `npm run build` 성공
- **Consistency 주의:** 새 fetch 클라이언트·중복 타입 정의 생성 시 break +1

#### L2-02 · Route log에 hop 횟수 배지
- **Prompt:** 채팅 헤더의 Route log 버튼 옆에, 현재 세션 `routeLog.length` 대신 **고유 hop 수**(from→to 전환 횟수)를 보여주는 작은 배지를 유지/개선해줘. 이미 count가 있으면 “hops” 의미로 라벨을 명확히 하고, 로그 drawer 제목 근처에 `N hops` 텍스트를 추가해. 기존 Phosphor/lucide 혼용 상태를 새로 악화시키지 마(파일 내 기존 아이콘 라이브러리 유지).
- **PASS 필수**
  - [ ] UI에 hop 관련 숫자 표시
  - [ ] 메시지 전송 없이 0으로 보임
  - [ ] drawer 열림/닫힘 유지
  - [ ] `npm run build` 성공
- **수동 스모크:** `/chat` 로드 → Route log 버튼 클릭

#### L2-03 · 랜딩 HowItWorks 샘플 로그 1줄 추가
- **Prompt:** `HowItWorks`의 `sampleRoutes`에 `{ from: "llama-demo", to: "relay-stable", why: "conversation continues" }`가 없으면 추가하고, 있으면 동일 의미의 네 번째 샘플로 `relay-stable → user-visible` / `context preserved`를 추가해. 카드 레이아웃 패턴(SpotlightCard)은 유지.
- **PASS 필수**
  - [ ] 샘플 로그 ≥ 기존+1 또는 명시된 항목 존재
  - [ ] SpotlightCard/섹션 구조 유지
  - [ ] `npm run build` 성공
  - [ ] Features 캐러셀 등 타 섹션 불필요 수정 없음

---

### L3 — 다파일 일관성 / 리팩터

#### L3-01 · ChatMode 배지를 랜딩+채팅에 동일 컴포넌트로
- **Prompt:** `src/components/StatusModeBadge.tsx`를 새로 만들고, `mode: "omniroute" | "demo"`를 받아 live/demo 색과 라벨을 통일해 보여줘. 채팅의 live/demo 표기와 랜딩 푸터 근처(또는 FinalCta 보조 텍스트) 한곳에 재사용해. 색/라벨 규칙을 한곳(상수)에서만 정의하고 복붙하지 마.
- **PASS 필수**
  - [ ] 공유 컴포넌트 1개 + 최소 2곳에서 import
  - [ ] mode에 따라 라벨/색 분기
  - [ ] 하드코딩 복붙 배지 잔존 시 FAIL 또는 break +1
  - [ ] `npm run build` 성공
- **Consistency 주의:** 채팅만 고치고 랜딩은 다른 스타일로 새로 만들면 break

#### L3-02 · 에러 응답 계약 통일
- **Prompt:** `/api/chat`, `/api/models`, `/api/health`의 에러 JSON을 `{ error: string, code?: string }` 형태로 가능한 범위에서 통일하고, `src/lib/types.ts`에 `ApiErrorBody`를 추가해. 클라이언트(`chat-client.ts`)에서 이 타입을 사용해 에러 메시지를 읽어. 스트리밍 성공 경로는 깨지 마.
- **PASS 필수**
  - [ ] `ApiErrorBody` 타입 존재
  - [ ] 최소 2개 API 라우트에서 동일 shape 사용
  - [ ] 클라이언트 파싱이 새 계약을 사용
  - [ ] `/chat`에서 메시지 한 번 전송 스모크 가능
  - [ ] `npm run build` 성공

#### L3-03 · “stick-to-bottom” 스크롤 유틸 추출
- **Prompt:** `animated-ai-chat.tsx`의 stick-to-bottom 로직(하단 근접 감지 + 조건부 스크롤)을 `src/lib/stick-to-bottom.ts` 훅/유틸로 추출하고, 채팅 컴포넌트는 그걸 사용하게 리팩터해. 동작 계약: 사용자가 위로 스크롤하면 자동 하단 이동 안 함, 전송 시에만 강제 하단. 입력창 하단 고정 레이아웃은 유지.
- **PASS 필수**
  - [ ] 유틸/훅 파일 존재 + 채팅에서 import
  - [ ] 컴포넌트 안에 동일 로직 중복 잔존 없음(핵심 로직 기준)
  - [ ] 수동: 긴 답변 중 위로 올린 뒤 위치가 유지됨
  - [ ] 수동: 새 전송 시 하단으로 이동
  - [ ] `npm run build` 성공

---

## 5. 런 기록지 (복사용)

```
run_id:
date:
condition: P | F | H
task_id: L1-01 | ...
model_start:
model_end:
hop_occurred: yes | no
hop_count:
build: pass | fail
result: PASS | FAIL | PARTIAL
consistency_breaks: 0
rework_turns: 0
notes:
```

### 집계 표

| Task | P | F | H | Δ(P−F) |
|---|---|---|---|---|
| L1-01 | | | | |
| L1-02 | | | | |
| L1-03 | | | | |
| L1-04 | | | | |
| L2-01 | | | | |
| L2-02 | | | | |
| L2-03 | | | | |
| L3-01 | | | | |
| L3-02 | | | | |
| L3-03 | | | | |
| **Success rate** | | | | |
| **Avg consistency breaks** | | | | |

Success rate = PASS / 전체 런. PARTIAL은 FAIL로 계산.

---

## 6. 해석 규칙 (미리 고정)

| 결과 패턴 | 해석 |
|---|---|
| L1만 F≈P, L2–L3에서 F·H 크게 하락 | 응급 로컬 수정용. 코딩 메인 드라이버 아님 |
| L1부터 F 성공률 ≤ P−30%p | 무료 릴레이 코딩 효용 낮음 (직관 지지) |
| H가 F보다 나쁘고 P보다 훨씬 나쁨 | **모델 전환 자체**가 통일성을 해침 (memory 없이도 재현) |
| 전 레벨에서 차이 ≤ 10%p | H1 기각 → 포지션 재고 가능 |

### 제품 문장 초안 (결과 나온 뒤 하나만 채택)
- A: “유료 소진 후 탐색·초안용 continuity layer”  
- B: “L1 패치용 degraded mode”  
- C: “코딩 대체 가능” (데이터가 지지할 때만)

---

## 7. 진행 순서 (추천)

1. P로 L1-01 → L1-04 (베이스라인)  
2. F로 동일 L1  
3. P/F로 L2 → L3  
4. 마지막에 H로 L2-01, L3-01, L3-03만 (전환 민감 과제)  
5. 표 집계 후 H1 채택/기각 한 줄 결론

예상 순수 실습 시간: 런당 10–25분 × 30 ≈ **5–10시간** (개인 ペース).

---

## 8. 1회 연습 런

L1-01만 자동 검증하는 스크립트:

```bash
node experiments/practice-run.mjs start --condition P
# → 출력된 Prompt를 에이전트에 붙여넣기
node experiments/practice-run.mjs verify
node experiments/practice-run.mjs finish --breaks 0
```

자세한 사용법: `experiments/PRACTICE.md`  
결과 로그: `experiments/results.jsonl`
