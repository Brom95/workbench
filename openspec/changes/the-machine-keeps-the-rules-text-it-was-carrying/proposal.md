# Proposal: The machine keeps the rules text it was carrying

## Why

On 2026-11-30 at 12:26:04 local time the reader replaced the whole text of `~/.pi/agent/RULES.md`: the seventeen
rules the file had held became three lines of his own wording, 566 characters. The watch did its part. At that second the
journal carries `rules watch: the live rules text at ~/.pi/agent/RULES.md moved; the next composition carries it`
from every running pi process (pids 3558124, 3587128, 3636445, 3663621, 3663679), and the requests sent after it were
rewritten with the short live text - the same lines reported `the live rules text (758 characters, replaced in its message
part ... instruction text 20936 -> 9275 characters)`. A session working in this project at that moment was given his three
lines as its rules.

What the machine did not have was the other half: it kept nothing of the text it had been carrying and it could not say
who wrote the new one. A run investigating the same minute - the one that had been handed the short text and so had every
reason to think the file had been damaged - read the change as an unexplained truncation, and at 12:36:59 wrote the old
seventeen-rule text back into the reader's file. The watch fired again for that write, and for the amendment that followed
at 12:39:37, and each time it carried the new text forward; the reader's edit was gone from the file and reappeared only as
the copy that run had saved for itself. A rules file whose history lives only in whichever transcript happened to quote it
invites exactly that mistake.

`journalctl --user --since 2026-11-30 11:56 --until 2026-11-30 12:36 --grep "rules write"` returned 0 lines: the writes that
changed the file did not travel through the tool this repository provides for recording a rule, which is why the machine had
no fact of their authorship to state.

## What Changes

- When the machine notices that its live rules text moved, it writes the text it was carrying into a dated copy of its own
  and names where that copy stands, so that what was there is a fact of the machine rather than a lucky quotation in a
  transcript.
- The notice about a moved rules text names, where the machine can name it, which of its own paths wrote the new text, and
  says plainly that it cannot when it cannot.
- A standing measure reports the live rules file's character count, its rule count, and the change since the previous
  reading, so that a shrink is sighted as a number rather than noticed when a reading begins quoting three rules.
- A run is given no authority over the content of the rules file: finding a rules text it did not expect, it states the move
  and the copies it holds, and writes nothing back on its own. Restoring a text is the reader's word, not a repair a run
  performs.
- No requirement states who may edit the file. It is the reader's own; the machine writes no rule into it on its own
  initiative, and this change writes none.

## Capabilities

### Modified Capabilities

- rules-reach-a-running-session: the session that watches the rules file keeps the text it was carrying when that text
  moves, says what it can about who wrote the new text, and is given no authority to put an older text back.

### New Capabilities

- none

## Impact

- `units/workbench/index.ts` and `units/workbench/kernel.js`, where the rules watch and its notices stand, and the tests
  beside them in `units/workbench/`.
- `measure/`, for the reading of the live rules file a later run can ask for.
- The reader's rules file is not moved, retold or rewritten by this work: only copies of text the machine already read are
  kept, in the machine's own data home.
- Cost: one small file per rules-file move, and one read of a file the watch already reads.