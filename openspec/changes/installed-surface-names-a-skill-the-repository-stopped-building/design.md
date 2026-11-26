# Design

## Decision 1. Keep the withdrawn skills in the answer, named and counted apart from the actionable ones

The proposal left the choice open - name them, drop them from the count, or keep them with a reason. It is made once
here: the installed answer keeps them, names them, and counts them under their own heading beside the ones a run can
act on. Rejected: dropping them - a record line that claims a file nobody builds then reads as a file to install, and
the comment in index.ts already records what one lump cost (measured 2026-11-18: 18 of 23 extension lines and 7 of 13
skill lines were in this state, and the answer called them "not installed", which reads as work to do). Rejected
too: a single count with a footnote - the number a run reads is the number it acts on, so the two counts have to be
separate numbers, not one number and an excuse.

## Decision 2. The words are the map's words

The map answer already splits these two: `not installed 0 (of which no source in this checkout 0)` and
`source gone 0`. The installed answer takes the same two names for the same two states, so one door's two answers
cannot disagree about what a record line means. Rejected: a new word ("retired", "withdrawn", "stale") for the same
state the map already names.

## Decision 3. The new sentence joins the requirement that already states the skill copy check

The proposal aimed it at "The installed surface names the repository it comes from". That requirement is damaged: its
text in openspec/specs/agent-tool-review/spec.md stops mid-sentence ("...reaches it The same door SHALL also") and it
carries five scenario headings made by cutting one sentence into pieces ("... - without writing the path from
memory", "... - answer the installed machine itself in one"). Copying that whole into a MODIFIED delta would launder
the damage into the next revision of the spec. The change's behaviour belongs to "The installed skill copy is the
repository's copy", which states same / differs / not installed for each machine skill and is intact. The damage is
opened as its own queued change, not repaired on the side of this one.

## Decision 4. The live reading of 2026-11-26 says something else than the proposal measured

The proposal quotes "installed skills compared with their sources: 6 match, 0 differ, 7 not installed". Today the same
call answers "0 match, 0 differ, 0 not installed (record unread at ~/.pi/agent/skills/.installed-record)":
the skills copy-installer was removed (pibot commit b089b8e, "the skills copy-installer is gone, the skill travels
inside the declared package") and the record it wrote no longer exists. The requirement still has to be written - the
installer that writes records again, or a machine holding an older record, meets the same seven names - and the test
is built from record lines the test owns, with the seven names quoted from this change's own proposal.
