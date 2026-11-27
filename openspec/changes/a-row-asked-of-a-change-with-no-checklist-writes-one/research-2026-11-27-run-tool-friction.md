# Run reading of 2026-11-27: what the session's own tool surface cost

Written as the analysis the kernel offered after
`2026-11-27-a-blocked-wake-up-asks-again-before-it-names-the-block` was archived on the reader's word. It reads that
change's record - `tasks.md` with the evidence each closed row carries, and `work.json` - and the run that produced it.

## What was measured, and with what

Both halves of the run sit in two transcripts of this machine's session store: `2026-11-27T05-09-57-886Z_01a21b69-…`
(1371 script calls, 2579 tool calls read out of the scripts) and `2026-11-27T16-47-12-057Z_01a21de7-…` (226 script
calls, 354 tool calls read out of the scripts). The standing instruments were re-run over the same window:

- `bun run measure/tool-call-friction.mjs --since 2026-11-27`: 4 sessions, 1901 script calls, 12 argument refusals,
  37 discovery calls (13 searches, 22 descriptions, 2 full catalogs).
- `bun run measure/tool-wall-time.mjs --since 2026-11-27`: 5191.45s waited of 56113.91s wall time (9.3%) over 1900
  calls; median 0.70s, 95th percentile 9.57s; the band over a minute carries 187.66s of the 5191.45s.
- `bun run measure/shell-versus-tool.mjs --since 2026-11-27`: the shell work the mode-message catalog tags to a
  ready-made tool is 57 code searches, 43 python-through-bash runs, 34 reads of a symbol or a module shape.
- `bun run measure/skill-offer-and-use.mjs --since 2026-11-27`: 8 skills offered per run costing 7130 characters of
  prompt; 4 of them (the four pi-lens ones) were named in all 4 sessions and opened by none; the four that were
  opened are openspec-pipeline, openspec-artifact-writing, ask-the-master, review-agent-tools.

Tool counts here come from two readings that answer different questions, and they are kept apart as the spec demands:
the count read off the calls the harness saw (1901 script calls) and the count read out of the scripts (2933 calls in
the two transcripts of this run).

## Where the refusals were

- Refusals the workbench tools answered: 5 in one script call and 2 in the earlier half, all of the shape
  "openspec_write: no tasks.md for <change> at <path>: a row joins a checklist". Opened as
  `a-row-asked-of-a-change-with-no-checklist-writes-one`, worked to green in this run.
- Refusals the harness answered about the script itself: 15 in the earlier half, 4 in this half. Each names the
  argument and what it wanted (`- scope: expected one of ["user","system"]`, `- evidence: expected string, got array`,
  `- code: missing`), and each killed every other call in that script. The tool text already names the arguments; the
  cost is the batch, and no tool of this repository can change how a script is validated. Left as a named cost.
- The archived change's own record carried a failure it did not chase: "TestNoSilentCut/long_arguments … once, and a
  repeat did not reproduce it". Re-taken at the archive commit 49e1b83: red on 4 of 5 separate runs of
  `go test ./internal/ui/telegram -run TestNoSilentCut -count=15`, red on 2 of 10 whole-package runs. Opened as
  `a-cut-tool-block-shows-the-call-from-its-arguments` in the pibot store, worked to green in this run.

## Take stock of what the run reached for

- `openspec_write` with `action: "row"` — reworked by this change: one call for the checklist and the row.
- `openspec_read`, `openspec_work`, `openspec_close`, `openspec_change` — kept; the refusals they gave in this run
  named the fix and the argument that supplies it.
- `journal` — kept, narrowed in use: the window is `since`, and `scope` is which journal, not the window (one refusal
  in each half of the run for passing the window through `scope`).
- `read`/`edit`/`bash` — kept. `bash` ran 1294 times across the two transcripts, 465 of them with grep; the lens
  notice already names `ast_grep_search` and 63 such calls were made, so the shell grep remains habit rather than
  necessity — the standing `shell-versus-tool` reading is what keeps it visible.
- The pi-lens mode notice — kept as a redirect, felt as a cost: it is reprinted inside every script answer of a
  TypeScript-touching run (27 answers in the earlier half, 4 in this half) and names a TypeScript-only procedure
  (`bun test <file>`) in a repository whose main suite is Go. No change opened: the reading that would decide it is
  `measure/mode-notice-sentences.mjs` re-run after the next change that touches only Go.
- The four pi-lens skill entries — candidate for retirement, not retired here: named in 4 of 4 sessions, opened by 0,
  costing part of 7130 characters of prompt per run, while the same advice arrives in the mode notice. The act is a
  settings entry (`skills` accepts `-pattern` exclusions), which is the reader's machine, not this repository's code.
- The reader-rule write — kept: two comments about how the agent behaves reached `~/.pi/agent/RULES.md` during the
  run and the next request carried them.

## What the analysis proposes and does not do

1. Two changes opened and worked in this run: `a-row-asked-of-a-change-with-no-checklist-writes-one` (pi-workbench)
   and `a-cut-tool-block-shows-the-call-from-its-arguments` (pibot).
2. A rule proposed, not written, because a rule enters the rules text from the reader's word: *a guard whose verdict
   changes between runs is a defect in the guard, not weather — when a check reads a map, an unordered collection or
   a result set, it names the order it reads in; a test that is re-run until it happens to pass guards nothing.*
   The sighting is the telegram case above.
3. One measurement named for the next review to re-take: `measure/skill-offer-and-use.mjs` and
   `measure/mode-notice-sentences.mjs` over the window of the next run, before any skill entry is retired.

## What the next review re-runs

`bun run measure/tool-call-friction.mjs --since <the day this run ended>`, `bun run measure/tool-wall-time.mjs
--since <same>`, `bun run measure/shell-versus-tool.mjs --since <same>` and
`bun run measure/skill-offer-and-use.mjs --since <same>`, compared with the numbers quoted above; and
`go test ./internal/ui/telegram -run TestNoSilentCut -count=15` repeated five times, which must answer ok every time.
