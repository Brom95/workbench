# Design

## Decision 1. The door refuses a rewrite that loses a row; it does not merge the new heading in

The measured incident (2026-11-25, recorded in the backlog left by a-blocked-wake-up-names-the-process-it-could-not-read)
was a rewrite meant to add a second heading. A merge would have to invent a group number and renumber the rows that
follow it, and the record beside the checklist keys every entry by the number the checklist gave that row — a merge
moves work.json out of step with the file it describes, which is the same damage in a different place. The refusal
costs the caller one copy-paste and keeps both files' numbers true. Rejected: auto-merge (it renumbers, and it does
the caller's thinking silently) and "protect closed rows only" (an open row carries its own Verify line and its own
record entry, and losing it is the same loss).

## Decision 2. A row is the number the checklist gave it

parseTasks already answers an id per row. A rewrite is accepted when every id already in the file appears in the new
content; titles, Verify lines and evidence lines may be retitled freely, and a row may move between groups. Rejected:
matching rows by title text, which reads an honest retitle as a drop.

## Decision 3. The refusal quotes each lost row whole

The refusal names each row by number, says whether it was closed or open, and quotes its title, its Verify line and
its Measured evidence. Copying those quoted lines into the new content is the whole fix, so the refusal is the
instructions and not only the "no". A row that has no Verify line is named as one the checklist owes one.

## Decision 4. An accepted rewrite says the record was checked against the checklist

After a whole-file checklist write the door reads the record beside the checklist and names what it found: how many
record entries match a row of the file it just wrote, and any entry keyed to a number the new checklist does not hold.
Rejected: pruning those entries silently — a record entry is evidence about a row a run attached, and a silent prune
is how 2026-11-25's stale entries stayed stale.

## Decision 5. What stays outside the door

tasks.md is still the run's own file: prose, a retitle, a row the run means to retire are hand edits, and the guard
that refuses a hand tick of a checkbox is untouched by this change. A change that holds no tasks.md yet keeps having
its checklist written whole, exactly as before.
