---
name: openspec-artifact-writing
disable-model-invocation: true
description: Write the artifacts of one OpenSpec change in the shape a repository validates - a proposal with Why/What Changes/Capabilities/Impact, a spec delta whose MODIFIED requirements are copied whole, a design of numbered decisions, and task rows that carry the evidence of what was measured when they close. Use when opening a change, writing or editing proposal.md, tasks.md, design.md or a specs/ delta, or when a change is about to be archived.
---

# Writing the artifacts of one OpenSpec change

Artifacts are not prose for this run. An archived delta becomes the repository's main spec; a task
row is what the next session, possibly a different agent, finishes from. Written in a private shape,
an artifact cannot be validated, cannot be diffed against the spec it rewrites, and cannot be picked
up cold - so it costs the next change, not this one.

## When this skill applies

One OpenSpec change is being written: a proposal, a spec delta, a design or a task row is opened or edited, or
the change is about to be archived.

## What following it consists of

Read what is already there and copy the shape from the newest finished change, write every artifact through the
tool that owns it, name what changes rather than the mechanism, write the test that can fail before the code,
copy a MODIFIED requirement whole, and close the change only when every row carries its evidence.

Before writing anything, read what is already there and copy the shape from the newest finished change - each
question asked of `openspec_read`, the tool that reads a change's planning, not of a shell loop over the files:

- `openspec_read { action: "changes", args: { archived: true } }` names the finished work and its row counts.
- `openspec_read { action: "show", args: { item: "<finished change>" } }` answers one finished change whole.
- `openspec_read { action: "spec", args: { item: "<capability>" } }` answers the capability a delta must copy.

## The four files and their shape

| File | Shape |
| --- | --- |
| proposal.md | Why / What Changes / Capabilities / Impact, in that order |
| design.md | numbered decisions - why this and not that, and what was rejected |
| specs/<capability>/spec.md | ADDED Requirements, MODIFIED Requirements, REMOVED Requirements |
| tasks.md | numbered groups of rows; each row ends in the measurement that closes it |
| work.json (beside tasks.md) | the record of the work: the change's `goal` state with its reason, per row the `files` it touches and the `notes` about what it needs, and any `block` with its reason and whose hands it is in |

`Capabilities` names only directories that exist under `openspec/specs/`. A capability invented
here is a spec file that will never be written.

The section is read by shape, not by wording. Write a heading per kind - `### New Capabilities` (with `None.`
and the sentence naming the capability the work belongs to) and `### Modified Capabilities` with one bullet per
capability, its name in backticks and what changes in it. The archive matches the delta it applies against
those names. Measured 2026-11-25, twice in one day: a proposal that carried `**Modified Capabilities**:` with
the name in the sentence, under a bold label and no heading, left the archive answering «spec deltas this change
holds that no capability line in its proposal names» - and the named capability was in the text both times.

## The tool writes the artifact, and the row with it

The artifacts of a change go to disk through `openspec_write`, not through the file tools of the session that
thought of them. Each act below is one call to the tool that owns the file it writes:

- `openspec_write { action: "artifact", change: "<change>", kind: "proposal", content: ... }` - and the same for
  `kind: "design"`, `kind: "tasks"`, and `kind: "specs"` with `capability: "<a capability the project already has>"`.
  The content is the whole file, sections included; the tool writes the address the layout names and nothing
  else.
- `kind: "tasks"` writes the whole checklist, so a rewrite replaces the rows that are already there. Write every
  `##` group of the change before the first row. Measured 2026-11-25: adding a second group to a change whose
  three rows were already closed dropped those three rows, their entries in `work.json` went stale, and the rows
  had to be written again with their evidence inside the same change. If the file must be
  rewritten after rows exist, copy the existing rows - their criteria and their measured notes - into the new
  content, and read `openspec_work action=state` afterwards to confirm no entry names a row the checklist lacks.
- `openspec_write { action: "row", change: "<change>", title: ..., files: [...], notes: [...] }` -
  the checklist row and the context it was created with arrive as one act, under the number the checklist gave
  the row. A row is one labelled line - its number and its own sentence - and nothing is attached under it while
  it is open. A call carrying neither `files` nor `notes` is refused, and the refusal names the row and the call
  to send.
- `openspec_write { action: "requirement", change, capability, heading, content }` - one requirement of a delta,
  replaced whole: its heading, its body and every `#### Scenario:` under it. A call naming a heading the delta does
  not hold is refused, and the refusal names the headings it does hold.
- `openspec_close { change, row, evidence }` - the row closed with the measurement written under it: the
  tick and the evidence arrive as one act, and a close carrying no evidence is refused.

Ask the shape first: `openspec_read { action: "instructions", args: { kind: "proposal | specs | design | tasks | apply" }, change: ... }`
answers what the CLI's own guidance requires of that kind, and the written file is expected to keep those
sections. These calls are the way a change's checklist and its delta text reach the disk: no artifact under
`openspec/changes/` is written, ticked or retyped another way.



A checklist row and a record entry answer different questions, and putting one in the other's place is
what makes both unreadable. The row carries the work, its number, its criterion, and the evidence under a
closed row. The record carries what the work is waiting on - a row that cannot go on until something else
moves, the files it touches, the sentences that tell whoever picks it next where it got to, and the state
of the goal. `openspec_work` (actions `note`, `block`, `unblock`, `goal`) is the only thing that writes the
record once the row exists, and the row itself enters the checklist through `openspec_write` with its first
context attached - that is what keeps a row from arriving with nothing on it. The record is read by the hand that
offers the next task, by the reader's status line and by the next session, and prose in the row's own text is read
by none of them.

## Name what changes, not the mechanism

A requirement, a task row and a new identifier are named by what changes and by the effect the
reader can see - **a refused message names the block that refused it**, **a draft-only block never
enters a delivered message**, **a working marker keeps its place until the next block**. A name that
carries no verb the project already says out loud cannot be asked for later, and cannot be found by
grep when the thing misbehaves.

The same applies to the code the change writes: name what the thing **is** and what it **does**
(`Compose`, `CarriesSomething`, `sendRichContent`), never how it works inside, and never a borrowed
word from another ecosystem (`render`, `run`, `payload`, `slot`) where the project already has its
own word for the thing. When an old name and a new one sit side by side in one file, the difference
between them goes into the names - that difference survives the next refactor, a comment does not.

To hear the project's own words, list the requirements already written down and the names already in
the code, and choose from them:

`openspec_read { action: "list", args: { specs: true } }` names the capabilities and their requirements, and
`openspec_read { action: "spec", args: { item: "<capability>", requirements: true } }` lists the requirements of one
spec. For the names already standing in the code, `symbol_search` answers the same question.

## The test has to be able to fail

The order is fixed: the test is written first, run, and read failing for the reason the line expects - a missing
symbol, a figure that did not move, an answer that stayed silent - and only then is the implementation written
that turns it green. The note under a closed row names that first failure beside the number that closed the row.
A row whose test was written after its code has no red to name, and its note is the sound of a row closed on a
test that only agrees with what the code already does. Where the row's measurement is not a test - a count read
from a file, a line the machine already printed, a document - the row's evidence names that and the note quotes
the number instead.

A fixture that has to go red names the document or record it was copied from - a transcript with its call numbers,
a report, a journal line, a diff - in the row's notes, because a fixture written from memory
agrees with whatever the un-fixed code already does. Measured 2026-11-18 in the session analysis of the change
`counters-name-what-they-count`: 2 of the 3 first fixtures for the prose tell-detector passed vacuously against the
un-fixed instrument, and only the phrase copied out of a report failed for the reason the row named; where the red
was taken against an older commit rather than a document, the note names that commit and the command that re-takes
the run against it.

One test stands for one use case. It names the thing that **fails** when the requirement does not hold, and it
is run before the code exists:

> go test ./internal/bot/ -run TestRefusedDelivery -v
> wants kind=details in the journal record, got none - FAIL

That is a red test first and green after. "The payload keeps its shape" says only where to
look, so the first implementation that looks right passes it and the requirement is left unguarded.
A row with no red test behind it is not closed, whatever its note claims. A closed row keeps the
number the check printed: the test named with its result, the commit, the command and the
count it printed. When the use case changes, the one test standing for it changes with it.

## MODIFIED means copied

Write the **whole** requirement - heading, body and every `#### Scenario:` - in the file's own style, with the new
sentence inside, and carry it into the change through the writing tool
(`openspec_write { action: "artifact", kind: "specs", change: ..., capability: ..., content: ... }`): a delta aimed
at a capability the project has no directory for is refused there, naming the capabilities it does hold. A MODIFIED requirement that drops a heading or a scenario fails
validation, and the dropped scenario is a requirement that quietly disappears at archive time:

```markdown
## MODIFIED Requirements
### Requirement: <the existing heading, unchanged>
<the existing body, with the new sentence inside>

#### Scenario: <every existing scenario heading, unchanged>
- **WHEN** ...
- **THEN** ...

## ADDED Requirements
### Requirement: <what changes, by its effect on the reader>
<one sentence for a reader who does not read the code>

#### Scenario: <the thing an implementation must get wrong to fail this>
- **WHEN** ...
- **THEN** ...
```

## Copied means whole, not re-cut

A copy that re-cuts the sentence it copies is how a spec gains a scenario named after its own requirement. Three
marks, each refused by the guard in units/workbench/spec-shape.test.mjs: a `#### Scenario:` heading that repeats the
name of its requirement - it is a piece of the requirement's sentence, not a case; a `**WHEN**` line that names no
case, where "a run reaches the case the requirement names" stands in place of the thing an implementation must get
wrong; a requirement body that stops where another sentence begins.

A requirement whose body outgrows the bound the strict check warns at (500 characters) is split into separate
requirements that each state one behaviour. It is never trimmed in the middle of a sentence, and it is never spread
into scenarios that carry the halves. Measured 2026-11-27: 51 scenarios over 18 requirements in three capability
specs of this repository carry these marks, and the archive that restated the moved tool specs on 2026-11-26 wrote
most of them.
## When the change is finished

Close every row with the measurement it asked for, then validate before archiving, because archiving
writes the delta into the main spec and syncs what will be read as truth:

`openspec_read { action: "validate", args: { item: "<change>", strict: true } }` answers the CLI's own strict check,
and `openspec_read { action: "rows", args: { change: "<change>" } }` answers which rows are still open.

Archiving is the run's own step once every row above is closed with its evidence - `openspec_change`
action=archive with the change name repeated, and no second word of the reader asked for - not a judgement call: it
moves files and rewrites the specs, and a change that holds a row still open is not archived at all.

## If a rule here is unclear

Do not guess from this file alone. Read a real artifact that already went through the cycle:
`openspec_read { action: "changes", args: { archived: true } }`, then `openspec_read { action: "show", args: { item: "<change>" } }` for its `proposal.md` and its `specs/` delta. This skill's own side
files stand beside it and are read when needed: `examples.md` holds a task row and the evidence line that closes it,
`glossary.md` the words of the workflow. If the repository has its own glossary or its own pipeline skill,
that one wins over the wording here.


## Where this skill ends

It ends when the change's artifacts pass the validator and every closed row of its checklist carries its evidence
line - that is the point where the pipeline's own rules and the reader's word take over. An artifact no change
asked for is outside this skill: name it as work to open, do not draft it. If the validator passes but a closed
row names nothing a check ran, the skill has not ended - the row is what it was written for.
