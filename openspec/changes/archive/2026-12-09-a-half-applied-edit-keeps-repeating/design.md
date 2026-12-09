# Design: a half-applied edit keeps repeating

## What stands today

The door exists and is live. `editCallWholeGuard` stands in `units/workbench/index.ts` beside the other doors of
the tool call, and the installed copy is byte-identical to the checkout (sha256 `530db491` on both files, read
2026-12-08). The check counts every anchor of a call in the file as it stands when the call arrives, and refuses
the whole call when an anchor is absent, appears more than once, or two anchors of the call stand inside one
another. Its refusals are in the journal of this machine on 2026-12-06, 2026-12-07 and 2026-12-08.

The requirement that owes this stands in `openspec/specs/machine-script-execution/spec.md`: a writing call is
checked whole before any part of it is applied. The proposal of this change reads as if that door were missing. It
is not missing, and the delta of this change adds beside it, not over it.

## What still breaks, measured

`bun units/self-review/review.mjs --since=2026-12-01 --store=<checkout>` counts the family 27 times over 19
records and 3711 script calls. That count reads record lines, and one failure is written up to three times in one
record - the answer text, the call's own error and the nested-call list - with prose and test fixtures beside it.

Counted once each, over the error of every nested call of every record: 42 failures in all records, 6 of them
inside 2026-12-02..2026-12-08 (2026-12-06T08:46, 2026-12-07T13:46, and four on 2026-12-08 at 12:02, 12:11, 12:13
and 14:10). Every one is a nested `edit` call of a codemode script. Five answer "was not found in the current
file content", one answers "appears 2 times". The guard was live for all six: its commit stands from 2026-11-30
and the journal carries its refusals inside the same window.

Probes fired through this session's own door on 2026-12-08:

| shape | answer |
| --- | --- |
| an anchor that matches twice, absolute path | refused whole, the file stands as it was |
| the same anchor through a relative path | refused whole, the path named in the refusal is the resolved one |
| two anchors whose regions overlap in one call | refused by the harness itself, nothing lands |
| two writing calls of one script sent over one file at the same moment | the first lands, the second is refused - the family's outcome, reproduced |

Not reproduced: the five "not found" failures. A record carries the arguments of the call and not the file as it
stood at the moment of the call, so the cause of those five cannot be read out of the records.

## The shape this takes

The check reads the file when its call arrives and knows nothing of what the other calls of the same script do to
that file. Two calls of one script over one file are therefore checked against the same text, and the second one
lands on a file the first already changed. The delta names the order the script writes as the order the calls are
settled in.

## Carried to the rows, not decided here

- Where the order stands: at the door of the tool call, or inside the script's own door.
- What the five "not found" failures owe: a record that carries the file's state at the moment of the call, or a
  reproduction that names the shape.
- The number the change moves: the family's count per thousand script calls, re-measured by review.mjs over the
  window after the fix lands, counted once per failure rather than once per record line.