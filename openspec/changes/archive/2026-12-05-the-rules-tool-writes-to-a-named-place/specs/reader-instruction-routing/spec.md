## MODIFIED Requirements

### Requirement: A standing rule is written by the rules tool and not by an openspec tool

The machine SHALL write a standing rule through a tool that answers no openspec question: the call names one of
the machine's three rules places by its target and carries one rule sentence; the tool creates a rules file that
does not exist, refuses a rule the file already carries, refuses a call that names no target or names a file by
path, and writes nothing in either refusal. The OpenSpec writing tool SHALL refuse a rule-write call and name
the tool that answers it.

#### Scenario: A project with no rules file

- **WHEN** the rules tool is called with a rules file that does not exist
- **THEN** the file is created with the rule as its first entry
- **AND** the answer names the path and says the file was created

#### Scenario: The openspec writing tool is asked for a rule

- **WHEN** a call asks the OpenSpec writing tool to append a rule sentence
- **THEN** the call is refused, no byte is written, and the refusal names the rules tool that answers the write

#### Scenario: The same rule asked twice

- **WHEN** the rules tool is called with a sentence the file already carries, allowing for a list marker and spacing
- **THEN** the call is refused and the file holds one copy of the rule

#### Scenario: The rule the reader gave reaches the rules text it belongs to

- **WHEN** a rule the reader stated is written through the rules tool
- **THEN** the answer names the rules text it wrote into, the rule it wrote, and how many rules that text now carries

#### Scenario: The place is named by its target, not by a path

- **WHEN** a call hands a target and a rule sentence and no path
- **THEN** the rule stands in the file that target names, and the answer names that file without asking for a scope

#### Scenario: A call hands a file path

- **WHEN** a call names a rules file by a file argument instead of a target
- **THEN** the call is refused, no byte is written, and the refusal names the target shape the call answers

### Requirement: The rules tool names the home the instruction belongs to

Before writing, the rules tool SHALL weigh the homes the instruction can live in - the machine rules text, the
reader's own rules text, the project's local rules text the call's target names, and the skill of the machine
that carries the situation - and SHALL name the home it chose with the fact the choice was read from.

#### Scenario: The instruction belongs to one repository

- **WHEN** the call hands a rule about how one repository is worked and targets the project's place, naming the
  project by the optional path when the working root holds several
- **THEN** the rule stands in that project's local rules text, and the answer names the file and the fact the choice was read from

#### Scenario: A skill of the machine already carries the situation

- **WHEN** the call hands a rule for a situation an entry skill of the machine carries
- **THEN** no rules sentence is written, and the answer names that skill file by the path a run opens and the sentence the skill body would carry

#### Scenario: The answer names what it weighed

- **WHEN** the tool chooses a rules text over a skill
- **THEN** the answer names the skill it passed over, or states that no skill of the machine carries the situation

## ADDED Requirements

### Requirement: The local place is named by an optional project path

The rules tool SHALL take an optional path that works only for the project's local rules text, naming which
project under the working root the rule belongs to when that root holds several. The path SHALL name a directory
that already exists; the local rules text inside it is created when the directory does not yet hold one. A path
handed to the machine's place or the reader's place is refused.

#### Scenario: One root holds several projects

- **WHEN** the working root holds more than one project and the call targets the local place with a path naming
  one of them
- **THEN** the rule stands in that project's local rules text, and the answer names the file it wrote

#### Scenario: The path is handed to a place that is not the local one

- **WHEN** a call targets the machine's or the reader's place and carries a path
- **THEN** the call is refused, no byte is written, and the refusal names that the path works for the local place alone

#### Scenario: The path names no existing directory

- **WHEN** the path a call hands names a directory that does not exist
- **THEN** the call is refused, and no directory or rules text is created for it

## REMOVED Requirements

### Requirement: A rule sentence is not written into a skill file

**Reason**: with the target fixed to one of the machine's three known files, no call can aim at a skill file,
so the refusal has no shape left to refuse. The content-based refusal stands: a situation a machine skill
carries is answered, not written, and that reading travels in the weighing requirement.

**Migration**: none - a call that hands a skill file path is refused by the target shape, which names the
places a rule has and the file each of them stands in.
