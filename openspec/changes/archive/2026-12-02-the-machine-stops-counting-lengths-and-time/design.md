# Design

## Context

See proposal.md - Why. The reading there names where the counting stands today: the mode notice's counts line (`units/workbench/index.ts:4101`) taken from a started process (index.ts:514-527), the rules limits and the composed character figures (`units/workbench/kernel.js:310,317`, `units/workbench/index.ts:2545`), the appeal's byte counts (`skills/appeal-to-the-reader/SKILL.md` step 3), and the standing measures`measure/session-scan.mjs`, `measure/rules-resend-payments.mjs`, `measure/tool-wall-time.mjs` - beside the four capability requirements that ask for them.

## Goals / Non-Goals

- Goal: nothing a run is greeted with or handed unasked carries a figure about its own length, its context or its time.
- Goal: the requirements that ask for such figures stop asking, so the specs stop promising readings no script answers.
- Non-goal: cutting bounds the machine enforces, or the guards that refuse an action.
- Non-goal: the tool-review requirement that states what the tool surface costs every request (`openspec/specs/agent-tool-review/spec.md:64`). That reading belongs to a review the reader opens, not to text a run is handed, and it is named here rather than cut in silence.

## Decisions

1. **Two kinds of numbers, and only one kind goes.** A figure the machine hands a run that did not ask for it goes; a bound the machine enforces, and a measurement a row's Verify line or the reader's word names, stay. Rejected: cutting every figure - a refusal that stops naming the bound it reached leaves a run without the thing it acts on, and today `RULES_LIMITS` is what refuses a 25th rule (`units/workbench/rules-text-is-bounded.test.mjs`).
2. **What goes is the figure a session is greeted with, not the instrument that answers a question.** The mode notice's counts come from the in-process reading (`surfaceReading`, units/workbench/index.ts:3817, used at 4403-4410); the reading that starts a fresh pi process (index.ts:514-527, `DEFAULT_SURFACE_READING_TIMEOUT_MS` 30 000 ms) answers `agent_files` with `action: installed` - "a session started after the install registers" - and stays, because that answer is asked for. Rejected: removing the started reading with the notice's line - it would cut an instrument a run calls on purpose and leave `agent_files` answering less than it does today.
3. **The priced finding-call sentence stays.** The withdrawal's price was taken once in fresh processes (`measure/tool-discovery-probe.mjs`) and `AGENTS.md` asks for it to be re-priced before the choice changes; it is a record of a decided choice, not a measurement of this run. What goes is the same sentence's tie to the session's own tool counts.
4. **A bound is not a measurement of a run.** `machine-script-execution` keeps both its requirements unchanged: a step naming no stop time is given the machine's bound, a step cut by it answers as cut, and the text that names the bound keeps naming it. Rejected: dropping the bound's own naming - a run then learns about the bound only after its step was cut.
5. **Only the standing measures whose subject is a run's lengths, contexts and durations are deleted.** `session-scan`, `rules-resend-payments` and `tool-wall-time` go with their guards. Measures over behaviour traces - `rules-compliance-reading`, `tool-call-friction`, `skill-offer-and-use` - stay and are taken under the rule the reader wrote on 2026-12-01: a standing reading is taken where a row's Verify line or his word names it.
6. **The appeal's byte counts leave the skill, not the spec.** `reader-appeal-procedure` never asked for figures: it requires the second version to be shorter, and a shorter version is told without printing lengths. The skill body is what carries the counting, so the skill body changes; the standing scan over installed skills is the guard. Rejected: a new requirement forbidding figures in an appeal - the capability states behaviour, and no behaviour of it was a byte count.
7. **The live capability Purpose moves with the requirement it promised.** `openspec/specs/run-behaviour-measure/spec.md:5` promises "what the standing rules cost on every request" and "how those answers came back"; the row that removes the standing measure rewrites that line, because a Purpose naming a cut reading reads as a promise kept.

8. **The walker moves before the scanner goes.** `measure/rules-compliance-reading.mjs:36` imports `walk` from `./session-scan.mjs`, and `measure/reader-message-language.mjs:16` names the same file as the walker it rests on - deleting the scanner first breaks a reading this change keeps. The walker moves to `measure/session-records.mjs` with the tests that pin its classification, and what is deleted is the scanner's reporting half: the per-tool figures, the durations, the standing-rules cost line, and `installer.test.mjs`'s line naming `measure/session-scan.test.mjs` as a shipped file. Rejected: keeping `session-scan.mjs` as a walker with its reporting cut out - a file named for a measure that no longer measures reads to the next run as standing machinery, which this repository's own rule about a probe and its row refuses.

## Risks / Trade-offs

- The installed copy and a running process keep the old text → the rows quote the checkout, then `bash install-extension.sh` and a fresh pi process carry it; the row evidence names the file it measured, not the intent.
- A guard removed with what it pinned could hide a regression → each removal names the file that goes with it in its own Verify line, and the suite count is quoted per group.
- `AGENTS.md` line "The run-start message has two figures, and only one is bounded" and the analysis skill's instrument list are prose that outlives the code → each is edited by the row that cuts what it names, not collected into a final group.

## Migration Plan

1. Rows in order: the run-start text, the rules-text naming, the appeal skill, the measures.
2. `bun test --timeout 30000` and `bun run typecheck` after each group.
3. `bash install-extension.sh` then a fresh pi process, before the change is archived.

## Open Questions

None. Whether the priced finding-call sentence and the enforced shell bound survive is decided above (3 and 4), and the tool-review cost reading is named as out of scope rather than left undecided.
