# reader-instruction-routing Specification

## Purpose

What a run does with a message the reader sends while it is working. The capability states where such a message lands - an open change, a rules file, or a new change proposal - and what the writing tool owes a project that holds no rules file yet.

## Requirements

### Requirement: A reader message lands in an open change, a rules file, or a new proposal

A message the reader sends while a run is working MUST become one of three things before the run goes on: a row or a note in an open change, a rule written into a rules file, or a new change proposal. The final message of that run states which one it became and where it stands.

#### Scenario: A message that changes what the application does

- **WHEN** the reader adds a demand while a change is being worked
- **THEN** the run puts it into that change as a row or a note before doing it
- **AND** the run's final message names the row or the note it became

#### Scenario: A message that is a standing rule

- **WHEN** the reader states how runs are to behave, in a project that holds no rules file yet
- **THEN** the run writes the sentence into a rules file and says which file
- **AND** the run's final message names the rule it wrote

### Requirement: A standing rule is written by the rules tool and not by an openspec tool

The machine SHALL write a standing rule through a tool that answers no openspec question: the call names the rules file and carries one rule sentence, the tool creates a rules file that does not exist, refuses a rule the file already carries, refuses a call that names no file, and writes nothing in either refusal. The OpenSpec writing tool SHALL refuse a rule-write call and name the tool that answers it.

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

### Requirement: The rules tool names which rules text a rule belongs to

The rules tool SHALL decide, from the rule it is handed, whether the rule states how the workbench works or how the reader wants his work done. A rule naming a tool, a skill or a mechanism the workbench owns goes to the machine rules text; a rule about the reader's own way of being worked with goes to his text. When the rule could be either, the tool SHALL write nothing and name both texts with the facts it read.

#### Scenario: A rule names a thing the workbench owns

- **WHEN** the rules tool is handed a rule about a tool or a skill the workbench registers or ships
- **THEN** the rule stands in the machine rules text, and the answer names that text and the name the choice was read from

#### Scenario: A rule names the reader's own way of working

- **WHEN** the rules tool is handed a rule about how the reader wants a report, a draft or a decision handled
- **THEN** the rule stands in the reader's own text and the machine rules text is not opened

#### Scenario: A rule could belong to either text

- **WHEN** the rule handed to the tool names a workbench mechanism and the reader's own way of working at once
- **THEN** no byte is written, and the answer names both texts and the two readings that fit

### Requirement: The rules tool names the home the instruction belongs to

Before writing, the rules tool SHALL weigh the homes the instruction can live in - the machine rules text, the reader's own rules text, the rules file of the repository the call names, and the skill of the machine that carries the situation - and SHALL name the home it chose with the fact the choice was read from.

#### Scenario: The instruction belongs to one repository

- **WHEN** the call hands a rule about how one repository is worked and names that repository's rules file
- **THEN** the rule stands in that file, and the answer names the file and the fact the choice was read from

#### Scenario: A skill of the machine already carries the situation

- **WHEN** the call hands a rule for a situation an entry skill of the machine carries
- **THEN** no rules sentence is written, and the answer names that skill file by the path a run opens and the sentence the skill body would carry

#### Scenario: The answer names what it weighed

- **WHEN** the tool chooses a rules text over a skill
- **THEN** the answer names the skill it passed over, or states that no skill of the machine carries the situation

### Requirement: A rule sentence is not written into a skill file

The rules tool SHALL refuse a call that asks it to append a rule sentence to a skill file, and SHALL answer with the path of that skill file, the sentence it would have carried, and the statement that a skill body moves through the change that carries it.

#### Scenario: A call aims the rule at a skill body

- **WHEN** a call hands the rules tool a skill file and a rule sentence
- **THEN** no byte is written, and the refusal names the skill file, the sentence, and the change route a skill edit goes by

### Requirement: A written rule keeps the form the machine uses for it

A rule the rules tool writes for a situation one of the machine's skills carries SHALL stand in the reader's own text in the form `rule: skill`, naming that skill. A rule for a situation no skill carries is written as a plain sentence, and the answer says no skill was named.

#### Scenario: The situation already has a skill

- **WHEN** the rules tool writes a rule for a situation an entry skill of the machine carries
- **THEN** the written sentence names that skill in the `rule: skill` form, and a reader follows it to the skill file with no body of the situation standing in the rules text

#### Scenario: Nothing carries the situation yet

- **WHEN** the rules tool writes a rule for a situation no skill of the machine carries
- **THEN** the sentence is written plain and the answer states that no skill was named
