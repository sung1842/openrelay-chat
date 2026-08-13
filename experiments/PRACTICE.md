# Practice run (L1-01)

1회 연습용. 과제·판정은 `coding-relay-eval.md`의 L1-01과 동일.

## 빠른 시작

```bash
# 1) 런 시작 (조건: P | F | H)
node experiments/practice-run.mjs start --condition P

# 2) 출력된 Prompt를 코딩 에이전트에 그대로 붙여넣기

# 3) 자동 검증 (타입 /api/health / diff 범위 / build)
node experiments/practice-run.mjs verify

# 4) consistency break 수동 카운트 후 기록
node experiments/practice-run.mjs finish --breaks 0
```

결과는 `experiments/results.jsonl`에 한 줄씩 append됩니다.

## 조건 메모

| 코드 | 의미 |
|---|---|
| P | 유료 모델만 |
| F | 무료 릴레이만 |
| H | 유료로 시작 후 무료로 hop (`finish --hop yes --hop-count 1`) |

## 기타

```bash
node experiments/practice-run.mjs prompt   # 프롬프트만 다시 출력
node experiments/practice-run.mjs status   # 현재 런 상태
node experiments/practice-run.mjs abort    # 런 취소 + 브랜치 삭제 시도
```

`verify` 전에 `npm run dev`가 켜져 있어야 `/api/health` 검사를 통과합니다.
