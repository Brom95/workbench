# Decisions

## 1. One reader, two readings

The measure reads the same session records the self-review already reads, with the same parser (`toolResult` entries with
`toolName`, `isError`, `durationMs`, `nestedCalls`), so failure families and behaviour come from one source instead of
two scripts that disagree. Chosen over a new logging path: the records already carry what is needed, and a new log
would be a second account of the same run.

## 2. Numbers are per month, never blended

The records hold tool names from different versions of the tool surface (`openspec_query` and `openspec_row_close`
alongside `openspec_read` and `openspec_close`). A single number over 110 sessions spanning two months reports a tool
surface that no longer exists, so every field is grouped by month and the newest month is the one a run acts on.

## 3. What the measure prints

Per month: tool answers and script failures; per tool - calls, answers marked error, median and 90th percentile
duration; bash calls split direct and inside codemode, with the share of all calls; identical repeated calls (same tool
and same arguments, same session); nested calls answered not-ok per tool; question calls with their total wall time;
and the standing rules' character count with the number of model responses it rides on. Fields are named in the answer
so a run quotes them instead of rereading records.

## 4. The measure is a tool, not a script

`run_measure` is registered as a workbench tool with actions `all`, `tools`, `repeat`, `cost` and a bounded answer,
declared in the catalog beside the other workbench tools. Chosen because every number in this change came from a
python script written in `/tmp` during the run - the same reading will be needed again, and a claim that cannot be
re-run inside the repository is not evidence.

## 5. Gates: the same task under two rules texts

Arms run headless: `pi --print "<task>"` in a scratch git repository, with `--agent-dir` pointing at a scratch agent
directory holding exactly one rules text. Three arms: the current standing text, a candidate one, and an empty one as
the control - the control is what makes a delta a claim rather than a story. Three runs per arm, graded by the measure
over the sessions those runs wrote plus the repository diff: lines added, lines removed, test files and tests left and
whether they pass, tool calls, identical repeated calls, wall time.

## 6. Cutting the rules keeps the guards honest

The standing-voice guard splits the rules text by numbered rule and names the policies the machine must keep. A merge
moves the numbers, so the guard is edited in the same row as the merge and its message names what it still requires.
The character budget is a measured figure the guard prints, moved only with a quoted measurement.

## 7. What is not taken from ponytail, and why

- The intensity levels (`lite`, `full`, `ultra`): the standing rules already say the agent owns the design and does not
  ask for one, and a dial that changes how assertive the agent is contradicts that.
- The `shortcut:` marker and its debt ledger: a deliberate deferral is already a change with a proposal and no rows,
  listed by the reading that lists worked business.
- Their codebase map (regular expressions over files, capped at 2,000 characters, missing nested and dynamic
  definitions by their own admission): this machine already has a parser-backed reading of the project and its symbols.
- Installing their pi extension: it injects a second instruction text every turn, and the machine keeps one rules text.

## 8. The instruments already exist; what is missing is that a run does not reach them

`measure/` holds 31 files and 4,432 lines on 2026-11-28. `measure/session-scan.mjs` (976 lines, with a 654-line test
beside it) already reads a session record and answers which tools this repository registers, which the harness
declared, which the agent called, and spells out the wasted calls one by one; `shell-versus-tool.mjs` and
`tool-wall-time.mjs` already measure the shell-versus-tool choice and per-tool wall time; `lever-price.mjs` measures
what the wording handed to a session and the declared tool set cost per request; `python-through-shell-count.mjs`
counts scripts run through the shell.

The defect is not the absence of instruments. It is that none of them reaches a run: no tool of the session calls
them, the standing self-review does not call them, and each is named for the change that wrote it. Every figure in
this change was therefore derived again by a fresh script in `/tmp` during the run, and nothing will re-run it later.
The same records show the cost of that: 371 identical repeated `openspec_query` calls and 1,301 identical repeated
bash calls inside single sessions - a run asking again what it already asked.

So rows 2.1 and 2.2 build on what stands rather than beside it: the per-month behaviour summary is added to
`measure/session-scan.mjs`, which already parses the records, and the workbench exposes it as the tool `run_measure`.
The self-review reading calls that tool instead of carrying a second parser. A first attempt at a separate
`units/self-review/measure.js` was written on 2026-11-28 and deleted in the same run for this reason.

