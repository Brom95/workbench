# Spec Delta

## MODIFIED Requirements

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL carry each watched rules text it holds in memory as its own marked block in the standing text it composes as the whole prompt a run is greeted with. The watched set is the global `~/.pi/agent/AGENTS.md`, each applicable project or ancestor `AGENTS.md`, and `MACHINE_RULES.md`; legacy `RULES.md` is not watched. Pi's separately supplied `project_context` SHALL NOT be composed a second time beside those blocks.

#### Scenario: The composed prompt carries the marked block and no block of the harness

- **WHEN** the workbench composes the standing text for a project whose global, local, and machine rules files it can read
- **THEN** the text carries one marked block per watched rules text, and the harness preamble, tool snippet list, own rules bullets, docs block, and separately supplied project context stand nowhere in it

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text with no marked rules block
- **THEN** the held rules blocks are added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries a marked rules block
- **THEN** only that block changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A text carrying its block is not paid twice

- **WHEN** the standing text already carries the marked block of a watched rules text
- **THEN** no second copy of that block is added to the request and the character count of the request does not grow by a rules block

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** any watched global, local, or machine rules text moves while a run is in flight
- **THEN** the held reading of that text is the moved text, and the next request carries it without a second reading of the file

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools

The installer SHALL ensure the checkout's named rule lines stand in the agent home's `MACHINE_RULES.md`, reading them from the named file and retiring lines named for retirement. It SHALL add only missing lines, preserve every other line, report counts, and refuse a line whose skill route lacks a file path. It SHALL NOT write global or local reader `AGENTS.md`; their migration is reader-approved.

#### Scenario: A machine installed from the checkout is greeted with the rules

- **WHEN** the installer runs against an agent home whose machine rules text holds none of the named lines
- **THEN** the machine rules text holds every named line and the answer says how many were added

#### Scenario: A second install adds nothing

- **WHEN** the installer runs again over an agent home where the named lines already stand
- **THEN** the machine rules text is byte-identical and the answer says every line already stood

#### Scenario: What the reader wrote is not the installer's to touch

- **WHEN** a global or local reader `AGENTS.md` holds lines the installer does not name
- **THEN** those lines stand in the same order and with the same bytes, and the installer writes no reader rules file

#### Scenario: A named line names a skill without the path a run opens

- **WHEN** the installer reads a named line that sends a run to a skill and carries no path to that skill's file
- **THEN** the install refuses the line, naming it, and writes nothing from it

#### Scenario: A line the checkout retires leaves the live text

- **WHEN** the live machine rules text holds a line the checkout names as retired
- **THEN** the install takes that line out, says how many lines it retired, and leaves every other line of the text standing with the bytes it had

#### Scenario: A retired line standing last leaves the live text

- **WHEN** the live machine rules text holds, as its last line, a line the checkout names as retired
- **THEN** the install takes that line out, says how many lines it retired, and the text stands without that line while every other line keeps the bytes it had

### Requirement: The standing text composes no section beside the rules blocks

The standing text the workbench composes as the whole prompt a run is greeted with SHALL carry the marked block of each watched global/local `AGENTS.md` and machine rules text and the line naming the directory the run works in. It SHALL NOT compose a preamble sentence, a skills section, a separate copy of Pi's project instructions, or a script-door call-shape part. Script-door rules SHALL stand in pi-stategate and in no workbench rules text or skill.

#### Scenario: A run is greeted with the rules blocks and the directory line

- **WHEN** the composition runs for a project whose rules files the machine reads
- **THEN** the text carries the marked block of each watched rules text and the line naming the working directory, and names no section heading of its own beside them and no script-door call-shape part

#### Scenario: The host hands project instructions to the run

- **WHEN** the harness offers the text of a project's `AGENTS.md` as context for the prompt
- **THEN** that context is not composed a second time beside the watched block, and the same reader rule appears only once in the forced standing text

#### Scenario: The way to call a tool is carried by the rules text

- **WHEN** the composition runs on a machine whose script door is supplied by pi-stategate
- **THEN** the workbench composed text carries no call-shape rule, and pi-stategate's own part carries that rule once

#### Scenario: The script-door rules are weighed for a home

- **WHEN** the rules about writing a call from a script are weighed between the machine rules text, a workbench skill, and pi-stategate
- **THEN** they stand in pi-stategate, and no workbench rules text or skill carries them

### Requirement: A changed rules text reaches the session through the standing text

The workbench SHALL carry a changed global or local `AGENTS.md`, or the changed machine rules text, into the standing text a run is met with, into the marked blocks of the requests it sends, and into the summary that carries the blocks through a compaction. It SHALL hot-reload the changed file and SHALL NOT write a message about that change into the session's conversation.

#### Scenario: A rules file rewritten while the machine works is met by the next composition

- **WHEN** any watched global, local, or machine rules text is written while a session runs
- **THEN** the next standing text and the next request carry the new text, each block naming the file it was read from and the moment of that reading

#### Scenario: No message about the change arrives

- **WHEN** any watched rules text changes while a session runs
- **THEN** no custom message about the rules stands in that session's conversation, and nothing in the standing text tells the run to look for a change

### Requirement: Each live rules text is watched by a watch standing on that file

The workbench SHALL watch global `~/.pi/agent/AGENTS.md`, each applicable local/ancestor `AGENTS.md`, and `MACHINE_RULES.md`, opened at session start and closed at end. It SHALL NOT watch legacy `RULES.md` or unrelated home entries. A file change retires that file's held reading without writing a conversation message; replacement keeps the watch on the same name.

#### Scenario: The watches stand on the two rules files and on nothing else

- **WHEN** a session starts in a project with global, local, and machine rules files
- **THEN** one watch stands on each of those files, no watch stands on legacy `RULES.md` or any unrelated home entry, and a change to another entry retires no reading

#### Scenario: A manual edit of either rules text is noticed at the file that holds it

- **WHEN** a global, local, or machine rules text is rewritten by hand while a session runs
- **THEN** the change is noticed without waiting for a composition, and the next request carries the new text

#### Scenario: A rules file replaced rather than written keeps its watch

- **WHEN** a watched rules file is moved away and another file stands in its name
- **THEN** the watch is opened again on the same name, and a later change to that file is noticed

#### Scenario: The notice is not a message

- **WHEN** a watch retires the reading a session holds of a rules text
- **THEN** no entry of any kind naming the change stands in that session's conversation, and the standing text carries no instruction to look for a change

#### Scenario: The watch ends with the session

- **WHEN** a session shuts down
- **THEN** every watch that session opened is closed with it, and no watch stands between sessions

## ADDED Requirements

### Requirement: Reader AGENTS files and machine rules replace the legacy watched pair

The workbench SHALL read and hot-reload reader rules from global `~/.pi/agent/AGENTS.md` and applicable project/ancestor `AGENTS.md` files, beside `MACHINE_RULES.md`. It SHALL NOT treat legacy `RULES.md` as a third reader rules source; when that file exists, the audit SHALL name it for an explicit migration and SHALL NOT silently merge it.

#### Scenario: Global and local reader rules are both present

- **WHEN** the agent home holds global `AGENTS.md` and the project holds a local `AGENTS.md`
- **THEN** the answer names both paths and their scopes, and the machine rules path separately

#### Scenario: Legacy RULES is left standing

- **WHEN** legacy `RULES.md` exists beside the AGENTS files
- **THEN** the audit names that legacy path and proposes migration without writing or merging it

### Requirement: Every watched rules block rides after the compaction summary

The workbench SHALL NOT write the compaction summary. After a compaction finishes, when its saved summary holds no marked rules blocks, the workbench SHALL put every watched global/local `AGENTS.md` and machine rules block back as its own entries, naming each rules file and the moment that text was read. It SHALL NOT duplicate a block the summary already carries.

#### Scenario: A summary an extension wrote stands as it was

- **WHEN** a compaction extension supplies the summary of a compaction
- **THEN** the workbench answers `session_before_compact` with nothing, and the summary's own content stands in the session unchanged

#### Scenario: A summary without blocks is followed by the watched blocks

- **WHEN** a compaction finishes with a saved summary that holds no marked rules blocks, whether the summary came from pi or from an extension
- **THEN** each watched block is put back as its own entry, with its file and reading moment, without starting a run

#### Scenario: A summary that carries a block is met with nothing for that block

- **WHEN** a compaction finishes with a saved summary that already carries a watched marked rules block
- **THEN** no second entry is injected for that block and no copy is added to the summary

### Requirement: The machine rules catalogue is limited to rule-maintenance routes

The machine rules text SHALL carry route lines only for skills that maintain the rules mechanism, and SHALL NOT carry routes for code work, background work, tool review, research, or script-door procedures.

#### Scenario: Only rule-maintenance routes stand

- **WHEN** the installer writes the machine rules catalogue
- **THEN** the catalogue names audit-surface and place-the-instruction with the full paths of their skill files
- **AND** it carries no route for working-with-code, long-steps-go-to-the-background, review-agent-tools, or research-and-analysis

#### Scenario: A moved procedure leaves the machine rules

- **WHEN** the reader's global or local `AGENTS.md` or a user-skill reference names one of the four moved skills
- **THEN** no corresponding route line is written into the machine rules text

## REMOVED Requirements

### Requirement: The agent home holds the two rules texts the machine reads
**Reason**: Reader rules now have global and local AGENTS homes, and legacy RULES.md is retired rather than watched as a third text.
**Migration**: Use the added watched-AGENTS requirement and migrate legacy RULES.md explicitly with reader approval.

### Requirement: The rules block rides after the compaction summary as its own entry
**Reason**: A run can watch several reader AGENTS files as well as machine rules, so one singular block is insufficient.
**Migration**: Use the added requirement that restores every watched block without duplicating blocks already in the summary.
