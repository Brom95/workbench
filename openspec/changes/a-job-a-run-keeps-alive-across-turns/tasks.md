# Tasks

## 1. The measure of what a run waits for

- [x] 1.1 Read the transcript shape the measure will read, and write down the two ends of one call.
  Verify: a session file of this machine answers an assistant entry whose content carries a `toolCall` block with a
  call id and an ISO `timestamp`, and a `toolResult` entry naming the same id in `toolCallId` with its own
  `timestamp` - quoted from `~/.pi/agent/sessions/` rather than described.
  Measured 2026-11-26: Quoted from ~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-26T16-22-37-636Z_01a218aa-8344-773b-aa1a-b309df2e0693.jsonl: an entry {"type":"message","timestamp":"2026-11-26T16:22:57.152Z","message":{"role":"assistant","content":[...,"toolCall:codemode"]}} is followed by {"type":"message","timestamp":"2026-11-26T16:23:04.512Z","message":{"role":"toolResult","toolCallId":"call_cf0774425f5e495a94ee0a73","toolName":"codemode"}} - the two ends of one call, 7.36s apart, both stamped at entry level (the message's own inner timestamp field is epoch millis and is not what is diffed).

- [x] 1.2 Write the test that names the three numbers the item asks for, and read it fail.
  Verify: `bun test --timeout 30000 measure/tool-wall-time.test.mjs` fails before the measure exists - the run
  answers `Cannot find module .../measure/tool-wall-time.mjs` - over a fixture transcript whose waits are known
  (a 7s call, a 0.5s call, a 2s span with no call at all).
  Measured 2026-11-26: RED FIRST: bun test --timeout 30000 measure/tool-wall-time.test.mjs printed «error: Cannot find module './tool-wall-time.mjs' from '.../measure/tool-wall-time.test.mjs'» with 0 pass 1 fail 1 error, before the measure file existed. A second red was read for the bands row: «AssertionError: the long band is not named by the tool that asked it: undefined».

- [x] 1.3 Write the measure beside its test.
  Verify: the same command answers 0 fail with the pass count quoted, and the fixture answers
  `waited 7.50s of 9.50s (78.9%)` with the longest call named and its tool named.
  Measured 2026-11-26: measure/tool-wall-time.mjs reads the store's own timestamps and answers the fixture with «waited 7.50s of 9.50s wall time (78.9%) inside 2 tool calls; longest call: bash 7.00s in 2026-11-20T10-00-00-000Z_fixture»; bun test --timeout 30000 measure/tool-wall-time.test.mjs -> 3 pass 0 fail (18ms), including «a call that was asked and never answered is named, not counted as a wait», which asserts calls 0 and unanswered 1 on a transcript whose call has no result entry.

## 2. The number, and the decision it makes

- [x] 2.1 Run the measure over this machine's session store and quote the numbers.
  Verify: `bun run measure/tool-wall-time.mjs --since 2026-11-18` prints the sessions read, the total wall time spent
  inside a tool call, the longest single call with its tool and its session, and the share of wall time that is
  waiting - all four quoted in the row's evidence with the window named.
  Measured 2026-11-26: bun run measure/tool-wall-time.mjs --since 2026-11-18 (store ~/.pi/agent/sessions, window 2026-11-18 to 2026-11-26, read 2026-11-26): «sessions 48 - waited 297549.37s of 746406.75s wall time (39.9%) inside 14679 tool calls; longest call: codemode 24132.77s in 2026-11-25T19-08-41-675Z_01a2141c-314b-73c5-857d-2ef8c1086996, calls asked and never answered: 14; waits by band: under 1s 6700, 1-10s 6049, 10-60s 1481, over 60s 449 (the band over 60s carries 236053.22s of the 297549.37s waited); the long band is codemode 448 calls carrying 235734.94s; the long band is ask_user_question 1 call carrying 318.27s; median 1.14s, 95th percentile 39.58s»; sessions read 48 of 106 files in the store. Re-running the same command later prints slightly larger figures (14683 calls) because the session store is still growing.

- [x] 2.2 Write the decision the number makes, in this change, and the requirement that keeps the measure standing.
  Verify: `openspec/changes/a-job-a-run-keeps-alive-across-turns/specs/agent-tool-review/spec.md` carries the ADDED
  requirement naming the standing measure, the proposal's Capabilities section says which of the two outcomes the
  number chose, and `openspec_query { action: "validate", args: { item: "a-job-a-run-keeps-alive-across-turns", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: design.md Decision 5 states the outcome the number gave - 12749 of 14679 calls (86.9%) answer within ten seconds, so the win is parallelism inside one script, which QuickJS already provides through Promise.allSettled - and Decision 6 states what the measure cannot tell apart (compute against a span that crosses a restart or a wait for the reader). proposal.md Capabilities now reads «None. background-tasks was conditional on the measurement asking for a job that outlives its turn; the number did not ask for one». specs/agent-tool-review/spec.md adds «The wall time a run waits inside a tool call is a standing measurement» (462-character body, two scenarios). openspec_query { action: "validate", args: { item: "a-job-a-run-keeps-alive-across-turns", store: "pi-workbench" } } answered "valid": true, "issues": [].

## 3. The repository agrees

- [x] 3.1 The suite and the new measure stand together.
  Verify: `bun test --timeout 30000` in pi-workbench answers 0 fail with the pass count quoted, and
  `bun run measure/tool-wall-time.mjs --since 2026-11-18` reprints the row 2.1 figures.
  Measured 2026-11-26: bun test --timeout 30000 in pi-workbench -> 402 pass 1 skip 0 fail over 36 files (the three new tests are the 36th file's); bun run typecheck answered only "$ tsc -p tsconfig.json" with exit 0; bun run measure/tool-wall-time.mjs --since 2026-11-18 reprinted «sessions 48 - waited 297562.20s of 746492.81s wall time (39.9%) inside 14683 tool calls», the same window and the same shape as row 2.1.

## Workflow follow-up

- Archive the change on the reader's named word.
