# Design

## Decision 1. An archived change states what its open rows mean, in a file beside its checklist

Three archived changes carry open rows and each one's reason lives somewhere else: a line inside the row text
("CANCELLED by the Master at 18:44 UTC 2026-11-05", blackhole-config-tuner), a commit message ("openspec: withdraw
user-ask-asks-the-reader", b2470a0), and a paragraph of another archive's own commit body ("the box stays open on
purpose: the work it names was measured as done", 1e9965b for layered-module-architecture). A check cannot read a
commit message, and a row's prose is not a state. So the statement gets a home the check can read: `withdrawal.md`
beside tasks.md, naming what stopped the work, whose hand stopped it, and the commit that says so. Rejected: teaching
the check to grep a row's text for the word "CANCELLED" - it would answer only for the one archive written in that
prose, and it reads a marker where a reason was asked for.

## Decision 2. A withdrawn direction keeps the name the machine already uses

Fourteen archives already carry `withdrawn-` in their directory name and the check reads them as history. The
fifteenth - user-ask-asks-the-reader - was named withdrawn by the Master in b2470a0 and its directory kept the plain
name, so the check called it a failure. The name is the fact the commit states; the directory takes it
(2026-11-09-withdrawn-user-ask-asks-the-reader) and no new marker file is invented for it.

## Decision 3. The check prints the state and the statement it read, and stays strict about silence

`STOPPED ON PURPOSE` joins FINISHED / WORK IN PROGRESS / BACKLOG / FAIL / WITHDRAWN, quoting the statement's own
sentence. An archived change with open rows, no `withdrawn-` name and no statement stays FAIL, and its line now names
what the check looked for - so silence is still damage, and only silence is.

## Decision 4. A row the closer cannot tick stays open, and the archive says so

`openspec_row_close` refuses to write into an archive, which is the rule this repository keeps (a row closes with its
evidence through the tool, or not at all). Two archives - layered-module-architecture row 16.18 and
a-readers-message-becomes-work-or-a-rule row 1.3 - have a row whose work was measured as done and whose tick the tool
will not write. They are not closed retroactively by hand; they get the statement that says why the box is open.
Rejected: letting the closer write into an archive - it would let a row closed years after its change was archived
look like work done at the time.

## Decision 5. The requirement the check is held to

`agent-tool-review`'s requirement "A check that reads the project's own work files survives the work finishing" gains
the archived-work state. Its text is 455 characters and truncated mid-sentence ("...named as such, not"), a leftover
of the 500-character bound the spec-shape guard bounds; the whole sentence is restored in the MODIFIED copy, and the new state is a separate ADDED requirement so neither
passes 500. The strict check refuses a MODIFIED block that drops a scenario it cannot match - the first draft of the
delta carried three of the four and was refused with «omits scenario(s) the current spec still has ... The modified
block has 3 scenarios; the current spec has 4» - so the scenario heading the reshape left malformed ("... - as a
failure") keeps its title and gets a body that states the failure case it belongs to. Retitling it is a separate
finding, named in the report, not a side effect of this change.
