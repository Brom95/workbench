# agent-instruction-voice Specification

## Purpose
What the words this extension writes into a run are for. The standing rules, the tool descriptions and the message written at a run's start travel with every request of every project on this machine, so they are held to ordinary vocabulary, to the policies they carry, and to a bound on their length.

## Requirements

### Requirement: Instruction text a run is given uses the names the harness uses

The standing rules an extension composes, the description of every tool it registers, and the message written
at a run's start SHALL state their requirements in ordinary words: a tool is a tool, an action is an action, and
a decision belongs to the person who made it. The text SHALL NOT tell the story of an earlier defect inside a
rule; where a rule rests on a measurement, the measurement SHALL be reachable from the work record or the
analysis that recorded it.

#### Scenario: The standing rules are read

- **WHEN** the standing rules are composed for a run on this machine
- **THEN** no sentence names a tool or an action by an invented name, and no rule carries a dated account of an
  earlier defect
- **AND** every policy the text named before the wording changed is still named

#### Scenario: A tool description and the run-start message are read

- **WHEN** a session is given the description of a tool this extension registers and the message written at its
  start
- **THEN** both name the work the tool answers and the shell work it replaces in ordinary words

### Requirement: The wording is guarded by a test that reads the text a run is given

The extension that composes the instruction text SHALL carry a test reading the composed rules, the repository
instruction files a run also reads, every registered tool description, and the composed run-start message. The
test SHALL fail naming each place the invented vocabulary returns, SHALL fail when a policy is missing rather
than restated, and SHALL fail when the composed text passes a stated character bound.

#### Scenario: Invented vocabulary returns

- **WHEN** a rule, an instruction file, or a tool description calls a tool by an invented name
- **THEN** the test fails and names whose text regressed, quoting the place the phrase stands at

#### Scenario: A policy is deleted instead of restated

- **WHEN** a rewrite drops a policy the rules used to state
- **THEN** the test fails naming the policy that is missing

### Requirement: The cost of the instruction text is measured against a stated bound

Because the standing rules travel with every request of every project on this machine, the composed text SHALL be
measured in characters against a bound the guard states, and a rewrite that moves the bound SHALL name the figure
measured before it and after it.

#### Scenario: The composed rules grow

- **WHEN** the composed standing rules exceed the bound the guard states
- **THEN** the guard fails and prints the character count it measured

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL NOT name a tool the session is not shown. Where a rule concerns such a
tool, the composed text SHALL name the way a run finds it, and the tool's name SHALL stay in its registration and in
the catalog line the run-start message carries.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers without printing its name, and the guard that reads the
  composed text names every tool name it finds standing there

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a deferred tool
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown goes
  stale the day a tool is added or dropped and is paid on every request of every project the extension is loaded in

### Requirement: The standing rules carry the order a run walks before writing code

The standing rules SHALL state the order a run walks before writing code - whether it is needed at all, whether this
code already holds it, whether the standard library or the platform does it, whether an installed dependency does it,
whether one readable line does it, and only then the minimum that works - and SHALL name what is never cut.

#### Scenario: A run writes what the codebase already has

- **WHEN** a run is about to add a thing this repository or the platform already provides
- **THEN** it uses what exists and says in one line what it did not build

#### Scenario: A run cuts something it must not cut

- **WHEN** the smallest change would remove validation at a trust boundary, error handling that prevents data loss,
  security, accessibility, or something the reader asked for
- **THEN** that part stays, and the rule's own list is what says so

#### Scenario: A report says what was not checked

- **WHEN** a run reports work to the reader
- **THEN** the report names what was skipped or not checked, beside what is unfinished and whose decision it is

### Requirement: The standing rules block is placed where a run reads it and counted as rules

The workbench SHALL compose the standing rules section at a stated position in the run prompt rather than wherever section order leaves it, and the standing measure SHALL report the number of rules the block carries beside its characters, bounded by both.

#### Scenario: the position is a decision, not an accident
- **WHEN** a run prompt is composed
- **THEN** the standing rules section stands at the position the composition states, and a test fails when it lands elsewhere

#### Scenario: the block is counted in rules, not only in characters
- **WHEN** the rules measure runs
- **THEN** it prints the rule count beside the character count, and both bounds are named

#### Scenario: a new rule costs a removed one
- **WHEN** a write would take the rule count over its bound
- **THEN** the write is refused and names a rule that can become a mechanism or be withdrawn

### Requirement: A reminder line can be measured against the standing block

The workbench SHALL be able to add a short reminder that the standing rules apply to what the run is doing, at a stated place in the request, and the standing measure SHALL answer whether runs carrying it came back with fewer refused or omitted steps than runs that did not. A reminder added without a reading that compares the two SHALL NOT be kept.

#### Scenario: a cheap line is priced before it is kept
- **WHEN** a reminder line is introduced
- **THEN** the measure names the refused-and-omitted call count before and after over named windows, and the line's own character cost beside them

#### Scenario: a reminder that changes nothing is withdrawn
- **WHEN** the two readings show the same count
- **THEN** the line is taken back out, and the reading that showed it saying nothing stands in the record

#### Scenario: full repetition is not the default
- **WHEN** the rules text is re-sent in full
- **THEN** it happens because the text moved or the run's history was compacted, and the measure names that event - not because every request pays the whole block again
