## MODIFIED Requirements

### Requirement: A pointer names only tools the session's own surface carries

Every tool a machine-written pointer names to a run SHALL be a tool this process reports as registered or declared in that session, and every tool the mode message's catalog names SHALL be named with the arguments a script writes for it. A tool the session reaches from inside a script the machine hands it counts as a tool that surface carries. A pointer that sends a run to a tool shaped for a different question costs that run a call it cannot pass.

#### Scenario: A question asked by name is pointed at the tool that reads names

- **WHEN** a guard answers a search whose pattern is one name
- **THEN** the statement beside the call names the tool that reads names, with the arguments a script writes for it, and not the tool shaped for a text pattern

#### Scenario: A tool the process does not report is not named

- **WHEN** the process reports neither reading tool and a guard answers a search over source files
- **THEN** the statement beside the call names no tool and says where the run can read what this process does carry

#### Scenario: A catalog tool with no shape written for it

- **WHEN** the catalog of the mode message names a tool whose arguments no line states
- **THEN** the check over the catalog fails, naming the tool and the work its line was meant to answer

#### Scenario: A rule names a tool the script reaches

- **WHEN** a standing rule names `read`, `bash`, `edit` or `write` as a tool a run calls from its script
- **THEN** the surface reading reports each of them as reachable from that script, and the rule names it with the arguments a script writes

## ADDED Requirements

### Requirement: The rules of a project live in its AGENTS.md and a run reads them there

A project's own rules SHALL stand in the `AGENTS.md` files of the roots that hold them. A run SHALL read the file of the root it works in before working there, SHALL write a project rule it is asked to write into that file, and SHALL NOT be handed a copy of that text in the prompt it is greeted with.

#### Scenario: A run starts work in a root that holds its own rules

- **WHEN** a run is about to edit code in a repository holding an `AGENTS.md`
- **THEN** it reads that file and follows what it states, and the prompt it was greeted with carried no copy of it

#### Scenario: The reader asks for a rule that belongs to one repository

- **WHEN** a run is told to write a rule that binds one repository
- **THEN** the rule is written into that repository's `AGENTS.md` through the writing tool, and the machine's own rules text gains no copy of it

#### Scenario: A rule every project's runs must follow is not copied into a repository

- **WHEN** the rule a run is asked to write binds every project of the machine
- **THEN** it stands in the machine rules text, and no repository's `AGENTS.md` gains a copy of it
