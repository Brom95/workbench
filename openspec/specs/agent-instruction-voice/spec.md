# agent-instruction-voice Specification

## Purpose
What the words this extension writes into a run are for. The standing rules, the tool descriptions and the message written at a run's start travel with every request of every project on this machine, so they are held to ordinary vocabulary, to the policies they carry, and to a bound on their length.

## Requirements

### Requirement: Instruction text a run is given uses the names the harness uses

The standing rules an extension composes, the description of every tool it registers, and the message written at a run's start SHALL state their requirements in ordinary words: a tool is a tool, an action is an action, and a decision belongs to the person who made it. The text SHALL NOT tell the story of an earlier defect inside a rule, and SHALL NOT rest a rule on a figure a standing reading printed.

#### Scenario: The standing rules are read

- **WHEN** the standing rules are composed for a run on this machine
- **THEN** no sentence names a tool or an action by an invented name, and no rule carries a dated account of an earlier defect
- **AND** every policy the text named before the wording changed is still named

#### Scenario: A tool description and the run-start message are read

- **WHEN** a session is given the description of a tool this extension registers and the message written at its start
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

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL name, at the step of calling a tool, the call a script writes to read a file, the call it writes for the finding answer, and the machine's base calls - the shell call, the two file calls, the machine's own script call and the harness's three search calls. The composed text SHALL NOT name any other tool the session is not shown; a rule about such a tool names the finding answer that reaches it instead.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers through the finding answer instead of naming it, and the guard that reads the composed text names every tool name it finds standing there besides the calls the machine names at the step of calling a tool

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a tool that is none of the calls the machine names at the step of calling a tool
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown goes stale the day a tool is added or dropped and is paid on every request of every project the extension is loaded in

#### Scenario: The base calls stand in the part a run is greeted with

- **WHEN** the machine composes the call-shape part for a session that writes its calls from a script
- **THEN** the part names each base call in the form a script writes it, with the arguments that call's own declaration carries, and the description of the script door carries the same calls

#### Scenario: A base call the process does not report

- **WHEN** the composition weighs the base calls against the calls the process reports and one of them is absent
- **THEN** the machine's own log names that call, and the text a run is greeted with is composed once rather than rewritten per session

### Requirement: The standing rules carry the order a run walks before writing code

The rules that govern code a run reads or writes SHALL stand in the machine rules text as one line naming the file of
one entry skill, and that skill SHALL carry the order a run walks before writing code, the list of what is never cut
for brevity, and the routes to the skills under it. Those rules SHALL NOT be held a second time as separate lines of
the standing text.

#### Scenario: A run writes what the codebase already has

- **WHEN** a run is about to add a thing this repository or the platform already provides
- **THEN** it uses what exists and says in one line what it did not build

#### Scenario: The order the skill states walks from need to minimum

- **WHEN** a run reaches the code entry skill with a thing to build
- **THEN** the order named there is walked in its sequence - whether the thing is needed at all, whether this code
  already holds it, whether the standard library or the platform does it, whether an installed dependency does it,
  whether one readable line does it, and only then the minimum that works

#### Scenario: A run cuts something it must not cut

- **WHEN** the smallest change would remove validation at a trust boundary, error handling that prevents data loss,
  security, accessibility, or something the reader asked for
- **THEN** that part stays, and the rule's own list is what says so

#### Scenario: A report says what was not checked

- **WHEN** a run reports work to the reader
- **THEN** the report names what was skipped or not checked, beside what is unfinished and whose decision it is

#### Scenario: The machine rules text is read for what it says about code

- **WHEN** the machine rules text is read
- **THEN** one line names the code work with the full path of the entry skill's file, and no other line of that text
  states how code is written

### Requirement: The standing rules block is placed where a run reads it and counted as rules

The workbench SHALL compose the standing rules section at a stated position in the run prompt rather than wherever section order leaves it, and the tool that writes a rule SHALL refuse a write that takes the rule count over the bound the kernel names. No standing reading reports this block.

#### Scenario: the position is a decision, not an accident

- **WHEN** a run prompt is composed
- **THEN** the standing rules section stands at the position the composition states, and a test fails when it lands elsewhere

#### Scenario: the block is counted in rules, not only in characters

- **WHEN** a rule write reaches the bound the kernel names
- **THEN** the write is refused naming the rule count and its bound, and no character figure is printed

#### Scenario: a new rule costs a removed one

- **WHEN** a write would take the rule count over its bound
- **THEN** the write is refused and names a rule that can become a mechanism or be withdrawn

### Requirement: Both live rules texts stand as a catalogue of the situations a run meets

The rules texts the machine keeps live - the reader's own text and the machine rules text - SHALL each stand as a catalogue: a line names one situation of the run's work and the one entry skill that carries it, by the full path of the file the run opens and by the act the run owes at that moment - opening that skill and following what its body states. Neither text SHALL carry a sentence stating the steps of a procedure the body of the named skill already carries.

#### Scenario: A run meets a situation the catalogue names

- **WHEN** a run stands in a situation a catalogue line names
- **THEN** it opens the skill that line names by the path the line gives and follows what its body states, and the rules text it was greeted with carried no copy of those steps

#### Scenario: A procedure stands in a rule line and in the skill that line names

- **WHEN** the workbench compares a rule line of a live rules text with the body of the skill that line names
- **THEN** it names the situation whose steps stand in both places, with the rule line and the skill file

### Requirement: The machine rules text carries its catalogue and the call shape a run needs

The machine rules text SHALL carry its catalogue and SHALL carry no rule line about writing a tool call from a script or about finding a tool, and no line stating the steps of a procedure a skill carries; the shape such a call is written in stands in the part the standing text composes beside the rules blocks.

#### Scenario: The machine text is read at its top level

- **WHEN** a run reads the machine rules text at the start of its session
- **THEN** it finds the catalogue lines and no line stating how to write a call from a script or how to find a tool, and the shape such a call is written in stands in the standing text the run is greeted with

### Requirement: A line that reaches a skill names the act it reaches it for

A catalogue line naming a skill file SHALL say what the run has to do, and the check that reads the list the installer writes from SHALL fail naming every such line that names the file and stops there.

#### Scenario: A rule line names a path and stops there

- **WHEN** the check reads `rules/skill-and-tool-rules.md` and finds a line reaching a `SKILL.md` path that says only where the skill stands
- **THEN** it fails naming that line and the situation it is for, and quotes the line it read

### Requirement: The call-shape part states how a result is printed and how a text search is written

The call-shape part a script-writing run is greeted with SHALL state that a call's answer is a value the script prints, read with serialization rather than a plain string conversion, and that a search for text a script carries is written with the literal flag of the search call rather than as a pattern. The two sentences SHALL name no tool the session is not shown and SHALL be read by the guard over the composed text like every other word of the part.

#### Scenario: A script prints a call's answer

- **WHEN** a session that writes its calls from a script is greeted with the call-shape part
- **THEN** the part states that the answer is a value to be printed with serialization, because a plain string conversion of an object answer prints [object Object] and the session reads nothing of the answer it paid for

#### Scenario: A script searches for text it carries

- **WHEN** the part states how a text search is written
- **THEN** it states the search is written with the literal flag of the search call when the text carries quotes, braces or a shape the pattern reading would refuse, and the sentence names no tool beyond the calls the part already names

### Requirement: A rule line is written in English

Every rule line of either live rules text - the reader's own text and the machine rules text - SHALL be written in
English. The tool that writes a rule SHALL refuse a rule line carrying non-Latin script, naming the rule and the
bound, and SHALL write nothing from it. The shape a rule line takes, stated in the skill body that weighs where an
instruction lives, SHALL name the language.

#### Scenario: A run writes a rule in a non-Latin script

- **WHEN** a run writes a rule line carrying Cyrillic, CJK or another non-Latin script through the write tool
- **THEN** the write is refused, naming the rule and the bound, and no byte is written to the rules text

#### Scenario: A rule line written in English lands in the file

- **WHEN** a run writes a rule line in English through the write tool
- **THEN** the rule is written and the answer names the file, the rule, and the count of rules the file now holds
