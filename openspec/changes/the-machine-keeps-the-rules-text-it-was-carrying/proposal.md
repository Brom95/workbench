# Proposal: The machine keeps the rules text it was carrying

## Why

On 2026-11-30 at 12:26:04 local time, the one file this machine carries its rules in - `~/.pi/agent/RULES.md` -
went from 12267 characters holding 17 rules to 566 characters holding 3, and the text that replaced it was three lines
this machine had never written. The journal recorded the fact and nothing beside it: at that second five running pi
processes each printed `rules watch: the live rules text at ~/.pi/agent/RULES.md moved; the next composition
carries it` (pids 3558124, 3587128, 3636445, 3663621, 3663679). Until 12:47 every run of this machine - its sessions,
its readings, and the reconciliation opened in the change
`rules-are-complied-with-and-reconciled-at-every-boundary` the same morning - was composed and measured against three
rules instead of seventeen, and the standing reading taken at 12:31 reported `rules text ~/.pi/agent/RULES.md
(3 rules, 566 characters)`, so any number quoted from it described a rulebook that no longer existed.

The watch notices a move and carries the new text forward. It keeps nothing of the text it replaced. The loss was
repaired only because a conversation record happened to hold a copy of the old text, and the writer cannot be named
from anything this machine records: `journalctl --user --since 2026-11-30 11:56 --until 2026-11-30 12:36 --grep
"rules write"` returned 0 lines, so the write did not travel through the tool this repository provides for recording a
rule, and `git log --all -S` over both roots found no commit that ever held the text that appeared in the file. The
17-rule text came back byte for byte from a copy this session's own record carries (12267 characters,
`md5 af550571fd2c574d8d9181f27de5e335`); the three-line fragment stands aside at
`/dev/shm/rules-fragment-before-restore-2026-11-30.md`.

Recovery depended on luck about where a transcript happened to be written. A rules file should not depend on luck.

## What Changes

- When the machine notices that its live rules text moved, it writes the text it was carrying into a dated copy of its
  own, and the journal line names where that copy stands, so the machine's records can restore what was there without
  hoping a transcript kept it.
- The notice about a moved rules text names, where the machine can name it, which of its own paths wrote the new text,
  and says plainly that it cannot when it cannot.
- A standing measure reports the live rules file's character count, its rule count, and the change since the previous
  reading, so a shrink is sighted as a number rather than noticed when a reading begins quoting three rules.
- No requirement states who may edit the file. The file is the reader's own; the machine writes no rule into it on its
  own initiative, and this change writes none.

## Capabilities

### Modified Capabilities

- rules-reach-a-running-session: the session that watches the rules file keeps the text it was carrying when that text
  moves, and its notice says what it can about who wrote the new text.

### New Capabilities

- none

## Impact

- `units/workbench/index.ts` and `units/workbench/kernel.js`, where the rules watch and its notices stand, and the tests
  beside them in `units/workbench/`.
- `measure/`, for the reading of the live rules file that a later run can ask for.
- The reader's rules file is not moved, retold or rewritten by this work: only copies of text the machine already read
  are kept, in the machine's own data home.
- Cost: one small file per rules-file move, and one read of a file the watch already reads.