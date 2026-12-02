# Proposal: The workbench installer writes its skill and tool rules

## Why

The reader's word of 2026-11-30: "Написание правил, связанных с навыками и инструментами привязанным к workbench нужно включить в инсталятор". Today a run that wants the machine to use a workbench skill or tool has to write the rule into `~/.pi/agent/RULES.md` by hand, in the middle of a session, and a second machine installed from the same checkout starts without them. The rules that bind the workbench's own skills and tools are a property of the package the installer writes, in the same way its manifest and its skills are: whoever installs the workbench should get the lines that tell a run to use what the workbench carries.

This row also lands the decision that sits beside it. The skill bodies are no longer carried by computed situations (row 1.6 of rules-are-complied-with-and-reconciled-at-every-boundary, the reader's word "От тригеров отказываемся"); what carries a skill into a run instead is a rule of the rules text naming it (row 1.7 of the same change). That makes the rules text the single place where a skill is attached to a moment, so it has to be written by the same step that installs the skills it names, not left to whichever run noticed the gap.

## What Changes

- `install-extension.sh` gains a rules step: it reads the rule lines the checkout names for its own skills and tools and ensures they stand in the agent home's `RULES.md`, appending only the lines that are not there, leaving every other line of that file untouched, and saying how many it added and how many already stood.
- The checkout holds those lines in one file, `rules/skill-and-tool-rules.md`, which is not installed into the package: the machine's rules stay one file at the agent home, and the installed copy carries no rules text of its own.
- The installer's own promise list and this repository's `AGENTS.md` say what it now does with rules text, replacing the sentence that said it installs none.
- Nothing is removed from a rules file by the installer: a line the reader wrote, or a line a run wrote at his word, stands unless he takes it out.

## Capabilities

### New Capabilities

None. The behaviour changed here belongs to `rules-reach-a-running-session`, which the section below lists as modified.

### Modified Capabilities

- `rules-reach-a-running-session`: the installed rules text is also written by the step that installs the workbench, for the rules that bind the workbench's own skills and tools.

## Impact

- `install-extension.sh` (its promise list, its install path, its `--check` answer), a new `rules/skill-and-tool-rules.md` in the checkout, and the guard in `installer.test.mjs` that runs the installer against a scratch agent home.
- `~/.pi/agent/RULES.md` gains the named lines on the next install and loses nothing it already held.
- No measure is owed by this change: the guard is the test that runs the installer twice against scratch.
