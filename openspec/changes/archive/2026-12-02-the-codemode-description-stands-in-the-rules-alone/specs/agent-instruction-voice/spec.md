## MODIFIED Requirements

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL name, at the step of calling a tool, only the two calls that step
needs: the call a script writes to read a file and the call a script writes for the finding answer. The composed text
SHALL NOT name any other tool the session is not shown. Where a rule concerns such a tool, the composed text SHALL
name the finding answer that reaches it, and the tool's name SHALL stay in its registration and in the answer that
finding step returns.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers through the finding answer instead of naming it, and
  the guard that reads the composed text names every tool name it finds standing there besides the file-reading call
  and the finding answer

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a tool that is neither the file-reading call nor the finding answer
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown
  goes stale the day a tool is added or dropped and is paid on every request of every project the extension is
  loaded in

### Requirement: The machine rules text carries its catalogue and the call shape a run needs

The machine rules text SHALL carry beside its catalogue one line bounding the script a run calls its tools from,
naming the call a run uses to read a file and the call a run uses for the finding answer, and SHALL carry no other
rule line about calling or finding a tool.

#### Scenario: The machine text is read at its top level

- **WHEN** a run reads the machine rules text at the start of its session
- **THEN** it finds the catalogue lines, the bounds of the script it calls tools from, and one line naming the call
  that reads a file and the call that answers the finding question, and no second line stating how to call or find a
  tool and no line stating the steps of a procedure a skill carries