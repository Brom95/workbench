## MODIFIED Requirements

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL NOT name a tool the session is not shown. Where a rule concerns such a tool, the composed text SHALL name the finding answer that reaches it, and the tool's name SHALL stay in its registration and in the answer that finding step returns.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers without printing its name, and the guard that reads the composed text names every tool name it finds standing there

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a deferred tool
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown goes stale the day a tool is added or dropped and is paid on every request of every project the extension is loaded in

### Requirement: The cost of the instruction text is measured against a stated bound

Because the standing rules travel with every request of every project on this machine, each watched rules text SHALL be measured in characters against the bound stated for that text, and a rewrite that moves a bound SHALL name the figure measured before it and after it.

#### Scenario: The composed rules grow

- **WHEN** the composed standing rules of one watched text exceed the bound stated for that text
- **THEN** the guard fails and prints the character count it measured and the text it came from

#### Scenario: Two texts are measured apart

- **WHEN** the machine rules text stands inside its bound while the reader's text does not
- **THEN** the guard fails naming only the reader's text, and the machine text is not cut to pay for it
