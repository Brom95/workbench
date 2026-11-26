# Tasks

## 1. The reading that names the friction

- [x] 1.1 A reading over this machine's own transcripts counts argument refusals and discovery calls
  Verify: a measurement, not a test - bun run measure/tool-call-friction.mjs --since 2026-11-18 prints per session and in total the counts over this machine's session directories; measured 2026-11-26 the reading answers 32 sessions, 13955 codemode calls, 113 argument refusals (3.5 per session) and 410 discovery calls (94 searchTools, 247 describeTool, 69 ALL_TOOLS). The 280 refusals and 301 discovery calls the proposal quotes came from a first version of this reading that was never committed and cannot be re-run: over the same window the loosest classifier (the harness's refusal words anywhere in a result) answers 142 results and 172 occurrences, not 280.
  Measured 2026-11-26: bun run measure/tool-call-friction.mjs --since 2026-11-18 (measure/tool-call-friction.mjs, committed by this row; reads only, writes nothing), 2026-11-26: «total: 32 sessions, 13955 codemode calls, 113 argument refusals (3.5 per session), 410 discovery calls: 94 searchTools, 247 describeTool, 69 ALL_TOOLS», with one line per session. || the proposal's headline figures could not be reproduced and the row's Verify line was rewritten to the reading that exists: over the same window the loosest classifier (the marker anywhere in a result) counts 142 results and 172 occurrences, the frame-anchored classifier 113 (bun run /tmp/occ.mjs, /tmp/both.mjs), against the 280 refusals, 301 discovery calls and 6288 codemode calls the proposal quotes from a first reading that was never committed. || scope of the window, named because it changes the number: 32 sessions, 13 of them in scratch or probe project directories (--tmp-pi-probe-*, --tmp-choice-probe-*); the same reading over one project directory answers 1 session, 343 codemode calls, 9 refusals.

- [x] 1.2 The reading's classifiers are guarded by a fixture copied from a real transcript
  Verify: bun test --timeout 30000 measure/tool-call-friction.test.mjs answers 0 fail after a red run in which a refusal quoted inside prose and a tool name named inside a script's own text are counted as calls.
  Measured 2026-11-26: red first, bun test --timeout 30000 measure/tool-call-friction.test.mjs against the first classifiers (the refusal words anywhere in a result; the discovery name anywhere in a script): 3 pass 2 fail, reading «AssertionError: a refusal quoted inside output the script printed counted as an argument refusal: true» and «AssertionError: a name that appears only inside a string literal counted as a discovery call: {"searchTools":0,"describeTool":2,"allTools":1}». || after the classifiers were anchored (the harness's Script error frame, and a scanner that takes string literals, regular-expression bodies and comments out of a script before counting names): 5 pass 0 fail. || the fixtures are quoted from transcripts on this machine, not invented: the refusal frame from ~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-26T10-54-29-398Z_01a2177e-...jsonl («Script error: Error: Validation failed for tool "openspec_project": - action: expected one of ["stores","templates","init"]»), the printed-refusal shape from this session's own reading of those transcripts, and the name inside a string literal from this session's search script (/describeTool\(/.test(...) and "describeTool(").

## 2. The catalog reads the declarations the process reports

- [ ] 2.1 A guard over the composed message goes red against the hand-copied shapes
  Verify: bun test --timeout 30000 units/workbench/catalog-names-its-tools.test.mjs fails first naming openspec_write and the argument row its line invents, and naming every reported tool whose declaration carries an action vocabulary while its line names none; the failure is quoted from a run against the commit this change starts from (a31244f).

- [ ] 2.2 The catalog line is composed from the declaration the process reports
  Verify: the same file answers 0 fail, and the message it composes over the fixture inventory names for openspec_write only the arguments its declaration carries and for agent_surface the three actions its declaration declares.

- [ ] 2.3 The hand-copied shape table is gone, and the one honest exception states its reason
  Verify: bun run typecheck answers 0 errors, and the guard test of 2.1 fails when a composed line falls back to a hand-written shape instead of the reported declaration; the line for the lens tool that answers no declaration until another tool activates it keeps its activation call and names why.

## 3. The price line carries measured figures

- [ ] 3.1 The message a run is handed quotes the counts row 1.1 measured
  Verify: the guard over the composed message fails while the price sentence carries the character counts of 2026-11-19, and passes when it names the 2026-11-26 counts with the window they were measured over and the command that measures them.

## 4. The finding call, decided by a number

- [ ] 4.1 A probe counts the calls a fresh session needs to reach an undeclared tool
  Verify: a measurement, not a test - measure/tool-discovery-probe.mjs starts fresh pi processes in a scratch project, one carrying this extension's run-start message and one with the harness finding call declared, and prints for each the number of calls before a registered-but-undeclared tool answers; both numbers are quoted in this row's evidence and in design.md decision 4.

- [ ] 4.2 The message states which choice stands and the count behind it
  Verify: the guard over the composed message fails when the finding-call sentence names no count, and passes with the probe's numbers quoted; the composed message stays inside the character bound the standing-text guard states.

## 5. The installed machine carries it
- [ ] 5.1 The installed unit carries the composed catalog, and the reading of 1.1 is re-taken over the sessions started after it
  Verify: the surface door reports the installed copy same-by-same against this checkout, and the re-taken friction reading prints the argument-refusal count of the sessions started after the install beside the 13-per-session figure measured over 2026-11-18..2026-11-26.