# OpenSpec words

The words of the workflow, the same in every repository that uses it. The words of the product are
this repository's own - its specs and code carry them, and its own skill or README wins over this
page.

| Word | Means |
| --- | --- |
| change | one directory under openspec/changes/, the unit of work: proposal, delta, design, tasks |
| capability | one name under openspec/specs/; a delta says which capabilities it changes |
| delta | the file under a change's specs/ that says what its requirements add, copy or remove |
| requirement | one "### Requirement:" block: a sentence of behaviour plus its scenarios |
| scenario | one "#### Scenario:" block: WHEN something, THEN what the reader can observe |
| task row | one numbered line of tasks.md: its number and its own sentence, nothing attached under it while it is open |
| evidence line | the `Measured` line a closed row carries - what was measured, and what it printed |
| archive | move a finished change into openspec/changes/archive/ and sync its delta into the specs |
| validate | the check that a change's artifacts are whole and its deltas fit the specs |
