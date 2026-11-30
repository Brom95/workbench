# rules-reach-a-running-session Specification

## Purpose

This capability is about a session that is already running when the standing rules move. It says the moved rule is
handed to that session in its own words, and that the path it travels is followed into the request the run actually
sends.

## Requirements

### Requirement: A rule that moved while a session runs is handed to that session as its own text

The workbench SHALL hand a session already running the rule that moved in the words the rule now stands in,
and SHALL NOT tell that session to read the rules file to find out what changed. The standing-rules part of
the request the session is about to send keeps carrying the whole live text, as it does today.

#### Scenario: A wording change reaches the run as text

- **WHEN** the wording of one standing rule moves while a session is working
- **THEN** the session is given that rule's entry as it now stands, naming its number, and is not told to read the rules file

#### Scenario: Nothing moved, nothing is said

- **WHEN** a session runs while the rules file is untouched
- **THEN** the session is told nothing about the rules

#### Scenario: Several rules moved before one run settles

- **WHEN** three standing rules move before the run settles
- **THEN** the session is given the three entries once each, in the order their numbers stand

### Requirement: The path a moved rule travels is measured in the request the run actually sends

The workbench SHALL keep a standing reading that answers whether a rule moved while a run is in flight reaches
the instructions the provider is sent, and that reading SHALL separate the instruction part of a request from the
conversation body rather than searching the whole request.

#### Scenario: A moved rule is followed through a live run

- **WHEN** the reading runs one live session whose rules file moves at a turn boundary
- **THEN** the reading says, for each request the session sends, whether the moved text stands in the instruction part, and what the session named as its standing rules

#### Scenario: The reading touches no live rules text

- **WHEN** the reading runs
- **THEN** the rules file it moves stands in a scratch agent home, and the machine's own rules file is left byte for byte as it was

### Requirement: The agent home holds one rules text and a second one is named

The workbench SHALL read the machine's rules from the one live rules text it greets a session with, and SHALL fail its suite while another file at the top level of the agent home presents itself as a rules text, naming that file and the live path. Retiring such a file into a subdirectory of the agent home clears the guard.

#### Scenario: A second rules text is sighted
- **WHEN** the agent home holds the live rules text and another file named as a rules text beside it
- **THEN** the suite is red, naming the second file and the live path it was written instead of

#### Scenario: A retired copy stops counting
- **WHEN** that file stands under a subdirectory of the agent home
- **THEN** the guard is green and names the live text as the only rules text

#### Scenario: Ordinary files are not rules texts
- **WHEN** the agent home holds markdown files that are not named as rules texts
- **THEN** the guard says nothing about them

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL carry the rules text it holds in memory in the named rules section of the prompt pi rebuilds for each request, meeting a run with that section at its start, and SHALL NOT rely on a request arriving with the rules already in it. Rewriting an assembled request stands only as the guard for a request carrying no such section.

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text without the rules section
- **THEN** the held rules text is added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries the rules section
- **THEN** only that section changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** the rules file moves while a run is in flight
- **THEN** the held reading is the moved text, and the next request carries it without a second reading of the file

### Requirement: The rules block is checked at the named moments, not only at the start

The workbench SHALL look for its rules block in the context a run works in whenever the rules file moves, a compaction happens or fails, a session starts or is replaced, the session is moved through the tree, another handler returns a conversation with fewer messages, or a rule is written by this run's own tool call, and SHALL keep one comparison standing before every model call.

#### Scenario: The comparison that stands before every call reads no file

- **WHEN** a model call is about to be made and no named moment has fired since the last comparison
- **THEN** the held rules text was compared against the block standing in the context, and the rules file was not read for that comparison

#### Scenario: A block that vanished from the conversation is put back

- **WHEN** another handler returns a conversation with fewer messages than it was given and the rules block stood among the removed ones
- **THEN** the next request is met with the block standing again

### Requirement: A stale rules block is not kept to save a prompt cache

The workbench SHALL replace the rules block whenever the held rules text differs from it, and SHALL NOT choose between correctness and keeping the provider's prompt cache warm. When the rules text has moved since the last cache-warming answer, the workbench SHALL answer that decision so the out-of-date prompt is not kept warm.

#### Scenario: A changed rules text invalidates the cache and that is accepted

- **WHEN** the held rules text differs from the block standing in the context
- **THEN** the block is replaced and nothing is done to keep the previous text warm

#### Scenario: A warming decision about a prompt whose rules moved is answered

- **WHEN** a cache-warming decision arrives and the held rules text has moved since the last answer
- **THEN** the answer stops the warming of that prompt instead of preserving the out-of-date text

### Requirement: The rules block survives compaction with its origin named

The workbench SHALL write the compaction summary of its own when a compaction happens, carrying the current marked rules block inside it and naming the rules file and the moment that text was read, and it SHALL carry forward the summary of the compaction before this one. When the summary came from pi rather than from the extension, the workbench SHALL put the marked block back as its own entry.

#### Scenario: The extension's summary carries the block and the earlier summary

- **WHEN** a compaction runs and the extension supplies the summary
- **THEN** the summary holds the marked rules block with the file it was read from and the moment of that reading, and the summary written by the previous compaction stands in it too

#### Scenario: A summary written by pi is followed by the block

- **WHEN** a compaction finishes with a summary the extension did not write
- **THEN** the marked rules block is put back as its own entry

### Requirement: The check says what it looked at

The workbench SHALL count, for its rules check, the requests it examined, the requests where it added or replaced the block, and the requests where the block already stood right, and SHALL write those counts where a later run can read them.

#### Scenario: Silence is not an answer

- **WHEN** requests were examined and nothing had to be changed
- **THEN** the counts say how many were examined and how many already stood right

#### Scenario: A rewrite is counted beside being logged

- **WHEN** the block was added to or replaced in a request
- **THEN** that request is counted as rewritten, in the same window as the examined count

### Requirement: The notice for a text-level move names which moved text left and which stands

When the notice a running session is given names moved lines rather than a numbered entry, it SHALL say for each
quoted line whether the line left the standing text or stands in it now, and its closing sentence SHALL describe
only what stands. Text named as gone SHALL NOT be presented as part of the standing rules, whatever it is quoted
beside. Text that arrived SHALL still be quoted whole, so a rewritten instruction text can be checked against it.

#### Scenario: A run is told what left and told nothing stands of it

- **WHEN** the standing rules lost text during the run and the notice is written for that move
- **THEN** the notice names the lines that left as gone
- **AND** no sentence of the notice asserts that the standing rules say what those lines said

#### Scenario: Added text is quoted whole and named as standing

- **WHEN** the standing rules gained text during the run
- **THEN** the notice quotes each added line whole and names it as standing now

### Requirement: A reminder reaches the run at the step the rule governs, and stops nothing

The workbench SHALL, when a call performs an action a standing rule governs, carry in that call's own answer one
line naming the rule by its number, the action shape the rule governs, what the step owes, and the call that would
pay it. The line SHALL NOT restate the rule's wording, SHALL NOT name rules the action cannot break, and SHALL NOT
delay, refuse, or undo the action it travels with.

#### Scenario: A planning step is reminded of what it owes

- **WHEN** a call writes a planning record or closes a row of a change, and a standing rule governs that action shape
- **THEN** the answer of that call carries one line naming the rule number, the shape, what the step owes, and the call that pays it, and the call's own work stands done

#### Scenario: A step no rule reaches says nothing

- **WHEN** a call performs an action no standing rule governs
- **THEN** its answer carries no reminder line

#### Scenario: The reminder is a line and names no rule wording

- **WHEN** a reminder line is composed for a step
- **THEN** it quotes no wording of the rule and stands within the character bound the change names
