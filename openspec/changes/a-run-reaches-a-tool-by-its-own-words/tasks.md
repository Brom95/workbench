# Tasks

## 1. The reading that names the friction

- [ ] 1.1 A reading over this machine's own transcripts counts argument refusals and discovery calls
  Verify: a measurement, not a test - bun run measure/tool-call-friction.mjs --since 2026-11-18 prints per session and in total the counts the proposal quotes for this machine's session directories (21 sessions, 280 harness argument refusals, 301 script-side discovery calls: 59 searchTools, 142 describeTool, 100 ALL_TOOLS, over 6288 codemode calls).

- [ ] 1.2 The reading's classifiers are guarded by a fixture copied from a real transcript
  Verify: bun test --timeout 30000 measure/tool-call-friction.test.mjs answers 0 fail after a red run in which a refusal quoted inside prose and a tool name named inside a script's own text are counted as calls.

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