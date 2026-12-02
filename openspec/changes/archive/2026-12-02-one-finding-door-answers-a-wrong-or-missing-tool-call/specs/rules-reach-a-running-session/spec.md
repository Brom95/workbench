## MODIFIED Requirements

### Requirement: The standing text composes no section beside the rules blocks

The standing text the workbench composes as the whole prompt a run is greeted with SHALL carry the marked block of each watched rules text and the line naming the directory the run works in, and SHALL NOT compose a preamble sentence, a section about calling or finding a tool, a skills section, or the text of a project's own instructions. The rules about writing a call from a script SHALL stand in the machine rules text and in no skill, which a run reaches only once it can write the call.

#### Scenario: A run is greeted with the rules blocks and the directory line

- **WHEN** the composition runs for a project whose rules files the machine reads
- **THEN** the text carries the marked block of each watched rules text and the line naming the working directory, and names no section heading of its own beside them

#### Scenario: The host hands project instructions to the run

- **WHEN** the harness offers the text of a project's AGENTS.md as context for the prompt
- **THEN** that text stands nowhere in the composed prompt, and a standing rule names the file a run reads it from

#### Scenario: The way to call a tool is carried by the rules text

- **WHEN** the machine rules text carries the rule about calling a tool from a script
- **THEN** the composed prompt carries that rule inside the machine block and composes no section that says it again

#### Scenario: The script-door rules are weighed for a home

- **WHEN** the rules about writing a call from a script are weighed between the machine rules text and a skill
- **THEN** they stand in the machine rules text, no skill carries them, and the text of the script door is filled from the machine rules text
