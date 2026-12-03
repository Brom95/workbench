# rules-reach-a-running-session Specification

## Purpose

This capability is about a session that is already running when the standing rules move. It says the moved rule is
handed to that session in its own words, and that the path it travels is followed into the request the run actually
sends.

## Requirements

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

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL carry each watched rules text it holds in memory as its own marked block in the standing text it composes as the whole prompt a run is greeted with, meeting a run with that text at its start, and SHALL NOT rely on a request arriving with the rules already in it. Rewriting an assembled request stands only as the guard for a text carrying no marked block, and it replaces a block that stands rather than adding a copy beside it.

#### Scenario: The composed prompt carries the marked block and no block of the harness

- **WHEN** the workbench composes the standing text for a run of a project whose rules files it can read
- **THEN** the text carries one marked block per watched rules text, and the harness preamble, its tool snippet list, its own rules bullets, its docs block and its project context stand nowhere in it

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text with no marked rules block
- **THEN** the held rules texts are added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries a marked rules block
- **THEN** only that block changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A text carrying its block is not paid twice

- **WHEN** the standing text already carries the marked block of a watched rules text
- **THEN** no second copy of that block is added to the request and the character count of the request does not grow by a rules block

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** either watched rules text moves while a run is in flight
- **THEN** the held reading of that text is the moved text, and the next request carries it without a second reading of the file

### Requirement: The duty to check the step stands in the standing text the run is greeted with

The workbench SHALL carry the duty to check the step in front of the run against its rules as the closing line of the composed rules area of the standing text, and SHALL carry that duty nowhere else: not beside the answer a tool returned, and not inside a message the reader wrote.

#### Scenario: A tool answers with its own result

- **WHEN** a run takes a step whose tool result the machine is about to hand back
- **THEN** the duty stood in the standing text of the request that call was made from, and the answer the run receives carries no block added to the tool's own result

#### Scenario: The duty is not written into what the reader wrote

- **WHEN** a message the reader sent reaches the conversation
- **THEN** its content stands as the reader wrote it, and the duty reaches the run from the standing text of the next request


### Requirement: The rules block is checked at the named moments, not only at the start

The workbench SHALL look for its rules block in the context a run works in whenever a watched rules file is noticed
by the watch that stands on it, a compaction happens or fails, a session starts or is replaced, the session is moved
through the tree, another handler returns a conversation with fewer messages, or a rule is written by this run's own
tool call. It SHALL keep one comparison standing before every model call.

#### Scenario: The comparison that stands before every call reads no file

- **WHEN** a model call is about to be made and no named moment has fired since the last comparison
- **THEN** the held rules text was compared against the block standing in the context, and the rules file was not
  read for that comparison

#### Scenario: A block that vanished from the conversation is put back

- **WHEN** another handler returns a conversation with fewer messages than it was given and the rules block stood
  among the removed ones
- **THEN** the next request is met with the block standing again

#### Scenario: A rules text changed by other hands is met at the next composition

- **WHEN** a watched rules text is written while the session runs and its file stamp changed since the held reading
- **THEN** the next standing text carries the new text read from the file, and the session is given no message about
  the change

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

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools

The installer that places the workbench extension in an agent home SHALL ensure that the rule lines the checkout
names stand in that home's machine rules text, reading them from a file the checkout names, and SHALL retire by name
the lines that checkout names as retired. It SHALL add only lines that do not already stand, leave every other line
of either rules text as it is, say its counts for both halves, and refuse a named line that sends a run to a skill
without naming its file.

#### Scenario: A machine installed from the checkout is greeted with the rules

- **WHEN** the installer runs against an agent home whose machine rules text holds none of the named lines
- **THEN** the machine rules text holds every named line and the answer says how many were added

#### Scenario: A second install adds nothing

- **WHEN** the installer runs again over an agent home where the named lines already stand
- **THEN** the machine rules text is byte-identical and the answer says every line already stood

#### Scenario: What the reader wrote is not the installer's to touch

- **WHEN** the reader's own text holds lines the installer does not name
- **THEN** those lines stand in the same order and with the same bytes, in a file the installer never opens

#### Scenario: A named line names a skill without the path a run opens

- **WHEN** the installer reads a named line that sends a run to a skill and carries no path to that skill's file
- **THEN** the install refuses the line, naming it, and writes nothing from it

#### Scenario: A line the checkout retires leaves the live text

- **WHEN** the live machine rules text holds a line the checkout names as retired
- **THEN** the install takes that line out, says how many lines it retired, and leaves every other line of the text
  standing with the bytes it had

### Requirement: The agent home holds the two rules texts the machine reads

The workbench SHALL read its standing rules from two watched texts at the agent home - the reader's own text and the machine rules text that fills `<machine_rules>` - and SHALL fail its suite while a third file at the top level of that home presents itself as a rules text, naming that file and the paths it was written instead of.

#### Scenario: Both texts are read and each names the block it fills

- **WHEN** the agent home holds the reader's text and the machine rules text
- **THEN** the answer names both paths and says which block of the run's standing text each one fills

#### Scenario: A third rules text is sighted

- **WHEN** a third file at the top level of the agent home presents itself as a rules text
- **THEN** the suite is red, naming that file and the two paths the machine actually reads

#### Scenario: A machine rules text is absent

- **WHEN** the machine rules text is missing while the reader's text stands
- **THEN** the composition names the missing path and greets the run with no invented machine rules

### Requirement: The standing text composes no section beside the rules blocks

The standing text the workbench composes as the whole prompt a run is greeted with SHALL carry the marked block of each watched rules text and the line naming the directory the run works in, and SHALL NOT compose a preamble sentence, a skills section, or the text of a project's own instructions. The rules about writing a call from a script SHALL stand in the part the standing text composes and in no skill.

#### Scenario: A run is greeted with the rules blocks and the directory line

- **WHEN** the composition runs for a project whose rules files the machine reads
- **THEN** the text carries the marked block of each watched rules text and the line naming the working directory, and names no section heading of its own beside them and beside the part naming the shape of a call from a script

#### Scenario: The host hands project instructions to the run

- **WHEN** the harness offers the text of a project's AGENTS.md as context for the prompt
- **THEN** that text stands nowhere in the composed prompt, and a standing rule names the file a run reads it from

#### Scenario: The way to call a tool is carried by the rules text

- **WHEN** the composition runs on a machine rules text that carries no line about writing a call from a script
- **THEN** the composed prompt carries that rule once, in the part it composes beside the rules blocks, and composes no second text saying it again

#### Scenario: The script-door rules are weighed for a home

- **WHEN** the rules about writing a call from a script are weighed between the machine rules text, a skill, and the part the standing text composes
- **THEN** they stand in the composed part, no skill carries them, and the text of the script door is filled from the composed part

### Requirement: A changed rules text reaches the session through the standing text

The workbench SHALL carry a rules text that changed - the reader's own or the machine's - into the standing text a
run is met with, into the marked rules block of the requests it sends, and into the summary that carries the block
through a compaction, and SHALL NOT write a message about that change into the session's conversation.

#### Scenario: A rules file rewritten while the machine works is met by the next composition

- **WHEN** either watched rules text is written while a session runs
- **THEN** the next standing text and the next request carry the new text, each block naming the file it was read
  from and the moment of that reading

#### Scenario: No message about the change arrives

- **WHEN** either watched rules text changes while a session runs
- **THEN** no custom message about the rules stands in that session's conversation, and nothing in the standing
  text tells the run to look for a change

### Requirement: Each live rules text is watched by a watch standing on that file

The workbench SHALL watch each live rules text it reads - the reader's own and the machine's - by a watch standing
on that file, opened when a session starts and closed when it ends. It opens no such watch before a session exists
and watches no other file. A change in a watched file retires the reading held of that file, so the next composition
reads it again, and writes no message into the conversation. A watch stands again on the same name when the file is
replaced rather than written.

#### Scenario: The watches stand on the two rules files and on nothing else

- **WHEN** a session starts above the home that holds its rules texts beside the machine's own state
- **THEN** one watch stands on each live rules text, no watch stands on any other entry of that home, and a change
  written to one of those other entries retires no reading and rewrites no request

#### Scenario: A manual edit of either rules text is noticed at the file that holds it

- **WHEN** either live rules text is rewritten by hand while a session runs
- **THEN** the change is noticed without waiting for a composition, whichever of the two files was written, and the
  next request carries the new text

#### Scenario: A rules file replaced rather than written keeps its watch

- **WHEN** a watched rules file is moved away and another file stands in its name
- **THEN** the watch is opened again on the same name, and a later change to that file is noticed

#### Scenario: The notice is not a message

- **WHEN** a watch retires the reading a session holds of a rules text
- **THEN** no entry of any kind naming the change stands in that session's conversation, and the standing text
  carries no instruction to look for a change

#### Scenario: The watch ends with the session

- **WHEN** a session shuts down
- **THEN** every watch that session opened is closed with it, and no watch stands between sessions

### Requirement: A re-read that answers the text already held is no rule that moved

The workbench SHALL hold the rules text it read and re-read it when that file's stamp moves or its watch fires. A
re-read that answers the text already held keeps the moment of the reading it replaces, so the marked block it
builds is the block already standing in the run's prompt, and no request is rewritten over it.

#### Scenario: A watched rules file touched without its text moving costs no rewrite

- **WHEN** a watched rules file moves its stamp while its text stands as it was
- **THEN** the next request is sent with the block it already carried, unrewritten, and no prompt cache is thrown
  away for that touch

#### Scenario: A text that moved is stamped with the moment it was read again

- **WHEN** a re-read answers a text different from the one the session held
- **THEN** the marked block names the file and the new moment of that reading, and the next request is rewritten
  with it once
