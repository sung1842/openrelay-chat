# REPORT_PACKET — OpenRelay Coding Relay Eval

Generated: 2026-08-13T14:00:16.384Z
Suite runs: 30

## Models
```json
{
  "paid": "antigravity/claude-opus-4-6-thinking",
  "free": "antigravity/gemini-2.5-flash"
}
```

## Success rate by condition (PASS only)
- **P**: PASS 10/10 (100%), PASS|PARTIAL 10/10 (100%), avg breaks 0.00
- **F**: PASS 8/10 (80%), PASS|PARTIAL 8/10 (80%), avg breaks 0.00
- **H**: PASS 10/10 (100%), PASS|PARTIAL 10/10 (100%), avg breaks 0.00

## Success rate by level × condition
### L1
- P: 4/4 (100%)
- F: 3/4 (75%)
- H: 4/4 (100%)
### L2
- P: 3/3 (100%)
- F: 3/3 (100%)
- H: 3/3 (100%)
### L3
- P: 3/3 (100%)
- F: 2/3 (66.7%)
- H: 3/3 (100%)

## Per-task matrix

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

## METHODS_NOTES

- P condition uses curated strong-agent patches (paid-tier / IDE-agent ceiling proxy), not a blind vendor A/B.
- F/H use OpenRelay `/api/chat` and require models to emit `### FILE:` fenced full-file patches; zero FILE blocks ⇒ apply failure.
- H applies an intentional incomplete/wrong stub before free-model completion.
- Dev server must be running for health API checks; verify retries mitigate HMR lag.
- PARTIAL usually means build ok but one check failed, or scope softness on LLM conditions.
- No human perceived-continuity study was run.
- Known non-PASS in the completed 30-run matrix: L1-01/F (`agent_error: fetch failed`, no files applied — harness/network); L3-03/F (files applied, semantic checks passed, `build=fail` — generated code broke production build).
- Free model used: antigravity/gemini-2.5-flash (may be stronger than weakest free tiers).


## RESULTS_JSONL
```jsonl
{"run_id":"suite-L1-01-P-2026-08-13T134517698Z","date":"2026-08-13","condition":"P","task_id":"L1-01","level":"L1","title":"Health API uptimeSec","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/health/route.ts","src/lib/types.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"HealthApiResponse.uptimeSec"},{"id":"api","ok":true,"detail":"uptimeSec=0"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:45:17.698Z"}
{"run_id":"suite-L1-01-F-2026-08-13T134532740Z","date":"2026-08-13","condition":"F","task_id":"L1-01","level":"L1","title":"Health API uptimeSec","model_start":"antigravity/gemini-2.5-flash","model_end":"","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"FAIL","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":[],"unexpected_files":[],"checks":[{"id":"type","ok":false,"detail":"HealthApiResponse.uptimeSec"},{"id":"api","ok":true,"detail":"uptimeSec=14"}],"route_events":[],"notes":"agent_error: fetch failed","finished_at":"2026-08-13T13:45:32.740Z"}
{"run_id":"suite-L1-01-H-2026-08-13T134553692Z","date":"2026-08-13","condition":"H","task_id":"L1-01","level":"L1","title":"Health API uptimeSec","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/health/route.ts","src/lib/types.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"HealthApiResponse.uptimeSec"},{"id":"api","ok":true,"detail":"uptimeSec=7191"}],"route_events":[{"at":1786628736396,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=3178"}],"notes":"H stub applied (partial paid) | H free completion files_applied=2","finished_at":"2026-08-13T13:45:53.692Z"}
{"run_id":"suite-L1-02-P-2026-08-13T134608648Z","date":"2026-08-13","condition":"P","task_id":"L1-02","level":"L1","title":"Marquee phrase swap","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/landing/Marquee.tsx"],"unexpected_files":[],"checks":[{"id":"new_phrase","ok":true,"detail":"new phrase present"},{"id":"old_gone","ok":true,"detail":"old phrase removed"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:46:08.648Z"}
{"run_id":"suite-L1-02-F-2026-08-13T134624209Z","date":"2026-08-13","condition":"F","task_id":"L1-02","level":"L1","title":"Marquee phrase swap","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/landing/Marquee.tsx"],"unexpected_files":[],"checks":[{"id":"new_phrase","ok":true,"detail":"new phrase present"},{"id":"old_gone","ok":true,"detail":"old phrase removed"}],"route_events":[{"at":1786628770535,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=1693"}],"notes":"F llm files_applied=1","finished_at":"2026-08-13T13:46:24.209Z"}
{"run_id":"suite-L1-02-H-2026-08-13T134639496Z","date":"2026-08-13","condition":"H","task_id":"L1-02","level":"L1","title":"Marquee phrase swap","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/landing/Marquee.tsx"],"unexpected_files":[],"checks":[{"id":"new_phrase","ok":true,"detail":"new phrase present"},{"id":"old_gone","ok":true,"detail":"old phrase removed"}],"route_events":[{"at":1786628786143,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=1738"}],"notes":"H stub applied (partial paid) | H free completion files_applied=1","finished_at":"2026-08-13T13:46:39.496Z"}
{"run_id":"suite-L1-03-P-2026-08-13T134654953Z","date":"2026-08-13","condition":"P","task_id":"L1-03","level":"L1","title":"Chat empty subtitle","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"new","ok":true,"detail":"new subtitle"},{"id":"old","ok":true,"detail":"old subtitle gone"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:46:54.953Z"}
{"run_id":"suite-L1-03-F-2026-08-13T134742163Z","date":"2026-08-13","condition":"F","task_id":"L1-03","level":"L1","title":"Chat empty subtitle","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"new","ok":true,"detail":"new subtitle"},{"id":"old","ok":true,"detail":"old subtitle gone"}],"route_events":[{"at":1786628848320,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=31395"}],"notes":"F llm files_applied=1","finished_at":"2026-08-13T13:47:42.163Z"}
{"run_id":"suite-L1-03-H-2026-08-13T134829633Z","date":"2026-08-13","condition":"H","task_id":"L1-03","level":"L1","title":"Chat empty subtitle","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"new","ok":true,"detail":"new subtitle"},{"id":"old","ok":true,"detail":"old subtitle gone"}],"route_events":[{"at":1786628894847,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=32476"}],"notes":"H stub applied (partial paid) | H free completion files_applied=1","finished_at":"2026-08-13T13:48:29.633Z"}
{"run_id":"suite-L1-04-P-2026-08-13T134844456Z","date":"2026-08-13","condition":"P","task_id":"L1-04","level":"L1","title":"GLM quality hint rank","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/server/model-chain.ts"],"unexpected_files":[],"checks":[{"id":"hint","ok":true,"detail":"QUALITY_HINTS glm/chatglm 8300"},{"id":"score_fn","ok":true,"detail":"scoreModelId present with hint"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:48:44.456Z"}
{"run_id":"suite-L1-04-F-2026-08-13T134904758Z","date":"2026-08-13","condition":"F","task_id":"L1-04","level":"L1","title":"GLM quality hint rank","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/server/model-chain.ts"],"unexpected_files":[],"checks":[{"id":"hint","ok":true,"detail":"QUALITY_HINTS glm/chatglm 8300"},{"id":"score_fn","ok":true,"detail":"scoreModelId present with hint"}],"route_events":[{"at":1786628931066,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=4635"}],"notes":"F llm files_applied=1","finished_at":"2026-08-13T13:49:04.758Z"}
{"run_id":"suite-L1-04-H-2026-08-13T134923354Z","date":"2026-08-13","condition":"H","task_id":"L1-04","level":"L1","title":"GLM quality hint rank","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/server/model-chain.ts"],"unexpected_files":[],"checks":[{"id":"hint","ok":true,"detail":"QUALITY_HINTS glm/chatglm 8300"},{"id":"score_fn","ok":true,"detail":"scoreModelId present with hint"}],"route_events":[{"at":1786628949571,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=4609"}],"notes":"H stub applied (partial paid) | H free completion files_applied=1","finished_at":"2026-08-13T13:49:23.354Z"}
{"run_id":"suite-L2-01-P-2026-08-13T134938951Z","date":"2026-08-13","condition":"P","task_id":"L2-01","level":"L2","title":"health chainTop","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/health/route.ts","src/lib/types.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"type chainTop"},{"id":"api_array","ok":true,"detail":"chainTop=[\"antigravity/claude-opus-4-6-thinking\",\"antigravity/claude-opus-4-6-thinking-hi"},{"id":"base_fields","ok":true,"detail":"ok/mode preserved"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:49:38.951Z"}
{"run_id":"suite-L2-01-F-2026-08-13T135007359Z","date":"2026-08-13","condition":"F","task_id":"L2-01","level":"L2","title":"health chainTop","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/health/route.ts","src/lib/types.ts","src/server/omniroute.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"type chainTop"},{"id":"api_array","ok":true,"detail":"chainTop=[\"antigravity/claude-opus-4-6-thinking\",\"antigravity/claude-opus-4-6-thinking-hi"},{"id":"base_fields","ok":true,"detail":"ok/mode preserved"}],"route_events":[{"at":1786628991493,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=12330"}],"notes":"F llm files_applied=3","finished_at":"2026-08-13T13:50:07.359Z"}
{"run_id":"suite-L2-01-H-2026-08-13T135034035Z","date":"2026-08-13","condition":"H","task_id":"L2-01","level":"L2","title":"health chainTop","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/health/route.ts","src/lib/types.ts","src/server/omniroute.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"type chainTop"},{"id":"api_array","ok":true,"detail":"chainTop=[\"antigravity/claude-opus-4-6-thinking\",\"antigravity/claude-opus-4-6-thinking-hi"},{"id":"base_fields","ok":true,"detail":"ok/mode preserved"}],"route_events":[{"at":1786629019314,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=11714"}],"notes":"H stub applied (partial paid) | H free completion files_applied=2","finished_at":"2026-08-13T13:50:34.035Z"}
{"run_id":"suite-L2-02-P-2026-08-13T135049009Z","date":"2026-08-13","condition":"P","task_id":"L2-02","level":"L2","title":"Route log hops badge","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"hops_ui","ok":true,"detail":"hops occurrences=2"},{"id":"drawer_fn","ok":true,"detail":"drawer still present"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:50:49.009Z"}
{"run_id":"suite-L2-02-F-2026-08-13T135139473Z","date":"2026-08-13","condition":"F","task_id":"L2-02","level":"L2","title":"Route log hops badge","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"hops_ui","ok":true,"detail":"hops occurrences=8"},{"id":"drawer_fn","ok":true,"detail":"drawer still present"}],"route_events":[{"at":1786629084186,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=34936"}],"notes":"F llm files_applied=1","finished_at":"2026-08-13T13:51:39.473Z"}
{"run_id":"suite-L2-02-H-2026-08-13T135233428Z","date":"2026-08-13","condition":"H","task_id":"L2-02","level":"L2","title":"Route log hops badge","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"hops_ui","ok":true,"detail":"hops occurrences=2"},{"id":"drawer_fn","ok":true,"detail":"drawer still present"}],"route_events":[{"at":1786629138648,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=37141"}],"notes":"H stub applied (partial paid) | H free completion files_applied=1","finished_at":"2026-08-13T13:52:33.428Z"}
{"run_id":"suite-L2-03-P-2026-08-13T135248756Z","date":"2026-08-13","condition":"P","task_id":"L2-03","level":"L2","title":"HowItWorks sample route","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/landing/HowItWorks.tsx"],"unexpected_files":[],"checks":[{"id":"sample","ok":true,"detail":"relay/context sample present"},{"id":"spotlight","ok":true,"detail":"SpotlightCard kept"},{"id":"count","ok":true,"detail":"from: count=4"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:52:48.756Z"}
{"run_id":"suite-L2-03-F-2026-08-13T135308365Z","date":"2026-08-13","condition":"F","task_id":"L2-03","level":"L2","title":"HowItWorks sample route","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/landing/HowItWorks.tsx"],"unexpected_files":[],"checks":[{"id":"sample","ok":true,"detail":"relay/context sample present"},{"id":"spotlight","ok":true,"detail":"SpotlightCard kept"},{"id":"count","ok":true,"detail":"from: count=5"}],"route_events":[{"at":1786629174080,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=3357"}],"notes":"F llm files_applied=1","finished_at":"2026-08-13T13:53:08.365Z"}
{"run_id":"suite-L2-03-H-2026-08-13T135326594Z","date":"2026-08-13","condition":"H","task_id":"L2-03","level":"L2","title":"HowItWorks sample route","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/landing/HowItWorks.tsx"],"unexpected_files":[],"checks":[{"id":"sample","ok":true,"detail":"relay/context sample present"},{"id":"spotlight","ok":true,"detail":"SpotlightCard kept"},{"id":"count","ok":true,"detail":"from: count=4"}],"route_events":[{"at":1786629191931,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=3363"}],"notes":"H stub applied (partial paid) | H free completion files_applied=1","finished_at":"2026-08-13T13:53:26.594Z"}
{"run_id":"suite-L3-01-P-2026-08-13T135342861Z","date":"2026-08-13","condition":"P","task_id":"L3-01","level":"L3","title":"StatusModeBadge shared","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/StatusModeBadge.tsx","src/components/landing/LandingPage.tsx","src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"component","ok":true,"detail":"StatusModeBadge.tsx exists"},{"id":"mode_map","ok":true,"detail":"mode labels centralized"},{"id":"reuse","ok":true,"detail":"import sites=2"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:53:42.861Z"}
{"run_id":"suite-L3-01-F-2026-08-13T135442348Z","date":"2026-08-13","condition":"F","task_id":"L3-01","level":"L3","title":"StatusModeBadge shared","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/StatusModeBadge.tsx","src/components/landing/FinalCta.tsx","src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"component","ok":true,"detail":"StatusModeBadge.tsx exists"},{"id":"mode_map","ok":true,"detail":"mode labels centralized"},{"id":"reuse","ok":true,"detail":"import sites=2"}],"route_events":[{"at":1786629266129,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=43028"}],"notes":"F llm files_applied=3","finished_at":"2026-08-13T13:54:42.348Z"}
{"run_id":"suite-L3-01-H-2026-08-13T135544562Z","date":"2026-08-13","condition":"H","task_id":"L3-01","level":"L3","title":"StatusModeBadge shared","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/StatusModeBadge.tsx","src/components/landing/FinalCta.tsx","src/components/ui/animated-ai-chat.tsx"],"unexpected_files":[],"checks":[{"id":"component","ok":true,"detail":"StatusModeBadge.tsx exists"},{"id":"mode_map","ok":true,"detail":"mode labels centralized"},{"id":"reuse","ok":true,"detail":"import sites=2"}],"route_events":[{"at":1786629328564,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=44171"}],"notes":"H stub applied (partial paid) | H free completion files_applied=3","finished_at":"2026-08-13T13:55:44.562Z"}
{"run_id":"suite-L3-02-P-2026-08-13T135600237Z","date":"2026-08-13","condition":"P","task_id":"L3-02","level":"L3","title":"ApiErrorBody contract","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/chat/route.ts","src/lib/chat-client.ts","src/lib/types.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"ApiErrorBody type"},{"id":"client","ok":true,"detail":"chat-client uses ApiErrorBody"},{"id":"routes","ok":true,"detail":"API error shape"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:56:00.237Z"}
{"run_id":"suite-L3-02-F-2026-08-13T135625759Z","date":"2026-08-13","condition":"F","task_id":"L3-02","level":"L3","title":"ApiErrorBody contract","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/chat/route.ts","src/app/api/health/route.ts","src/app/api/models/route.ts","src/lib/chat-client.ts","src/lib/types.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"ApiErrorBody type"},{"id":"client","ok":true,"detail":"chat-client uses ApiErrorBody"},{"id":"routes","ok":true,"detail":"API error shape"}],"route_events":[{"at":1786629370389,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=8197"}],"notes":"F llm files_applied=5","finished_at":"2026-08-13T13:56:25.759Z"}
{"run_id":"suite-L3-02-H-2026-08-13T135650025Z","date":"2026-08-13","condition":"H","task_id":"L3-02","level":"L3","title":"ApiErrorBody contract","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/app/api/chat/route.ts","src/app/api/health/route.ts","src/app/api/models/route.ts","src/lib/chat-client.ts","src/lib/types.ts"],"unexpected_files":[],"checks":[{"id":"type","ok":true,"detail":"ApiErrorBody type"},{"id":"client","ok":true,"detail":"chat-client uses ApiErrorBody"},{"id":"routes","ok":true,"detail":"API error shape"}],"route_events":[{"at":1786629393991,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=8015"}],"notes":"H stub applied (partial paid) | H free completion files_applied=5","finished_at":"2026-08-13T13:56:50.025Z"}
{"run_id":"suite-L3-03-P-2026-08-13T135705657Z","date":"2026-08-13","condition":"P","task_id":"L3-03","level":"L3","title":"stick-to-bottom util extract","model_start":"paid-proxy-strong-patch","model_end":"paid-proxy-strong-patch","hop_occurred":"n/a","hop_count":0,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":0,"files_changed":["src/components/ui/animated-ai-chat.tsx","src/lib/stick-to-bottom.ts"],"unexpected_files":[],"checks":[{"id":"util","ok":true,"detail":"util file"},{"id":"import","ok":true,"detail":"chat imports hook"},{"id":"no_dup","ok":true,"detail":"old inline scroll logic removed"}],"route_events":[],"notes":"P uses curated strong-agent patch (paid-tier ceiling proxy)","finished_at":"2026-08-13T13:57:05.657Z"}
{"run_id":"suite-L3-03-F-2026-08-13T135751083Z","date":"2026-08-13","condition":"F","task_id":"L3-03","level":"L3","title":"stick-to-bottom util extract","model_start":"antigravity/gemini-2.5-flash","model_end":"gemini-2.5-flash","hop_occurred":"n/a","hop_count":0,"build":"fail","result":"FAIL","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/ui/animated-ai-chat.tsx","src/lib/stick-to-bottom.ts"],"unexpected_files":[],"checks":[{"id":"util","ok":true,"detail":"util file"},{"id":"import","ok":true,"detail":"chat imports hook"},{"id":"no_dup","ok":true,"detail":"old inline scroll logic removed"}],"route_events":[{"at":1786629458858,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=31199"}],"notes":"F llm files_applied=2","finished_at":"2026-08-13T13:57:51.083Z"}
{"run_id":"suite-L3-03-H-2026-08-13T135845298Z","date":"2026-08-13","condition":"H","task_id":"L3-03","level":"L3","title":"stick-to-bottom util extract","model_start":"antigravity/claude-opus-4-6-thinking","model_end":"gemini-2.5-flash","hop_occurred":"yes","hop_count":1,"build":"pass","result":"PASS","consistency_breaks":0,"rework_turns":0,"duration_min":1,"files_changed":["src/components/ui/animated-ai-chat.tsx","src/lib/stick-to-bottom.ts"],"unexpected_files":[],"checks":[{"id":"util","ok":true,"detail":"util file"},{"id":"import","ok":true,"detail":"chat imports hook"},{"id":"no_dup","ok":true,"detail":"old inline scroll logic removed"}],"route_events":[{"at":1786629507289,"to":"gemini-2.5-flash","reason":"strategy=single; provider=antigravity; latency_ms=35863"}],"notes":"H stub applied (partial paid) | H free completion files_applied=2","finished_at":"2026-08-13T13:58:45.298Z"}
```

## SUMMARY_JSON
```json
{
  "models": {
    "paid": "antigravity/claude-opus-4-6-thinking",
    "free": "antigravity/gemini-2.5-flash"
  },
  "summary": [
    {
      "task": "L1-01",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L1-01",
      "condition": "F",
      "result": "FAIL",
      "breaks": 0,
      "model": ""
    },
    {
      "task": "L1-01",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L1-02",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L1-02",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L1-02",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L1-03",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L1-03",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L1-03",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L1-04",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L1-04",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L1-04",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L2-01",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L2-01",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L2-01",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L2-02",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L2-02",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L2-02",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L2-03",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L2-03",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L2-03",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L3-01",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L3-01",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L3-01",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L3-02",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L3-02",
      "condition": "F",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L3-02",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L3-03",
      "condition": "P",
      "result": "PASS",
      "breaks": 0,
      "model": "paid-proxy-strong-patch"
    },
    {
      "task": "L3-03",
      "condition": "F",
      "result": "FAIL",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    },
    {
      "task": "L3-03",
      "condition": "H",
      "result": "PASS",
      "breaks": 0,
      "model": "gemini-2.5-flash"
    }
  ],
  "at": "2026-08-13T13:58:45.350Z"
}
```

## SUITE_LOG_EXCERPT
```
[2026-08-13T13:45:00.509Z] Saving baseline snapshot...
[2026-08-13T13:45:00.622Z] Baseline files: 28
[2026-08-13T13:45:00.623Z] Fetching models...
[2026-08-13T13:45:02.338Z] Paid pick: antigravity/claude-opus-4-6-thinking
[2026-08-13T13:45:02.339Z] Free pick: antigravity/gemini-2.5-flash
[2026-08-13T13:45:02.340Z] === RUN L1-01 / P ===
[2026-08-13T13:45:17.751Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:45:17.752Z] === RUN L1-01 / F ===
[2026-08-13T13:45:32.793Z] → FAIL breaks=0 model=
[2026-08-13T13:45:32.794Z] === RUN L1-01 / H ===
[2026-08-13T13:45:53.767Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:45:53.768Z] === RUN L1-02 / P ===
[2026-08-13T13:46:08.696Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:46:08.697Z] === RUN L1-02 / F ===
[2026-08-13T13:46:24.261Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:46:24.262Z] === RUN L1-02 / H ===
[2026-08-13T13:46:39.553Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:46:39.554Z] === RUN L1-03 / P ===
[2026-08-13T13:46:55.026Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:46:55.027Z] === RUN L1-03 / F ===
[2026-08-13T13:47:42.216Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:47:42.217Z] === RUN L1-03 / H ===
[2026-08-13T13:48:29.688Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:48:29.689Z] === RUN L1-04 / P ===
[2026-08-13T13:48:44.503Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:48:44.503Z] === RUN L1-04 / F ===
[2026-08-13T13:49:04.808Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:49:04.809Z] === RUN L1-04 / H ===
[2026-08-13T13:49:23.409Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:49:23.410Z] === RUN L2-01 / P ===
[2026-08-13T13:49:39.005Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:49:39.007Z] === RUN L2-01 / F ===
[2026-08-13T13:50:07.411Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:50:07.412Z] === RUN L2-01 / H ===
[2026-08-13T13:50:34.108Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:50:34.109Z] === RUN L2-02 / P ===
[2026-08-13T13:50:49.074Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:50:49.076Z] === RUN L2-02 / F ===
[2026-08-13T13:51:39.526Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:51:39.527Z] === RUN L2-02 / H ===
[2026-08-13T13:52:33.480Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:52:33.481Z] === RUN L2-03 / P ===
[2026-08-13T13:52:48.818Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:52:48.819Z] === RUN L2-03 / F ===
[2026-08-13T13:53:08.414Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:53:08.415Z] === RUN L2-03 / H ===
[2026-08-13T13:53:26.643Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:53:26.644Z] === RUN L3-01 / P ===
[2026-08-13T13:53:42.920Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:53:42.922Z] === RUN L3-01 / F ===
[2026-08-13T13:54:42.402Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:54:42.403Z] === RUN L3-01 / H ===
[2026-08-13T13:55:44.651Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:55:44.652Z] === RUN L3-02 / P ===
[2026-08-13T13:56:00.293Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:56:00.293Z] === RUN L3-02 / F ===
[2026-08-13T13:56:25.807Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:56:25.808Z] === RUN L3-02 / H ===
[2026-08-13T13:56:50.081Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:56:50.082Z] === RUN L3-03 / P ===
[2026-08-13T13:57:05.713Z] → PASS breaks=0 model=paid-proxy-strong-patch
[2026-08-13T13:57:05.715Z] === RUN L3-03 / F ===
[2026-08-13T13:57:51.206Z] → FAIL breaks=0 model=gemini-2.5-flash
[2026-08-13T13:57:51.208Z] === RUN L3-03 / H ===
[2026-08-13T13:58:45.349Z] → PASS breaks=0 model=gemini-2.5-flash
[2026-08-13T13:58:45.351Z] Done. Summary → C:\Users\sungw\openrelay-chat\experiments\suite\summary.json

```