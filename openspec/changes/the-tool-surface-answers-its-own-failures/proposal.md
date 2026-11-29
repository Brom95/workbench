# Proposal

## Why

Two classes of failure in this machine's own runs cost a call instead of doing work: a script that never
parsed, and a call the tool refused on the shape of its arguments. Both come back with a message the run has
to interpret a second time, and both recur every day of the session that finished this work. Read from
`~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-27T16-47-12-057Z_01a21de7-5eb9-72f1-b007-ba9d43130088.jsonl` on 2026-11-29: 3203 wrapper calls carried 54 script-parse deaths (3 on 2026-11-27, 25 on 2026-11-28, 21 on 2026-11-29) and 42 answers naming "Validation failed for tool" (5, 24 and 13 on the same days), spread over openspec_change, openspec_work, journal, openspec_write, openspec_read, lens_diagnostics, ast_grep_outline, bg_start, lens_diagnostic_mark and codemode.

The standing rule that already speaks to the first class - a script is passed as written, and text meant for
another program is a separate value, written to a file when it is long - stood in the rules text through all
54 refusals. A sentence in the rules text is paid in every request of every project and did not hold the
behaviour, so the carrier for both classes has to be a mechanism the run cannot step around.

## What Changes

- A wrapper call whose script did not parse answers with one line beside the error, naming the shape that
  broke - a string literal closed by an apostrophe or ended at a backtick, a here-document ended at its name,
  an escape left over from a nested literal - and naming the cheaper form: write the payload into a file and
  pass its path. The line is added by this repository at the result boundary, not by the script sandbox, and
  it is added only to an answer that already failed to parse.
- The workflow tools this repository registers read the action's own arguments from one place, so a call that
  puts them beside the action and a call that puts them under an arguments object are both accepted; the
  refusal that remains names the accepted shape in a form the next call can copy verbatim.
- The two classes are re-counted over a later session record with the reading this repository already keeps
  (measure/wrapper-call-scan.py, classes "script did not parse" and "tool refused the argument"), so the
  change carries its own re-measurement instead of a claim.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `machine-script-execution` - a requirement is added: a script call that never parsed says what broke and
  what to do instead, in the same answer that carries the error.
- `openspec-workflow-access` - a requirement is added: the tools that reach the workflow accept the action's
  arguments from one place, and a refusal on argument shape states the shape it accepts.

## Impact

- units/workbench/kernel.js and units/workbench/index.ts - the result boundary that annotates a failed script
  call, and the argument reading of the workflow tools this repository registers.
- Tests in units/workbench for both behaviours, planted red first.
- measure/wrapper-call-scan.py already counts both classes, so no new reading is written; the numbers this
  proposal rests on are re-taken from a later session record by the same reading.
- No change to upstream pi or to the codemode sandbox: the annotation is added by this repository's own tool
  result handler.
