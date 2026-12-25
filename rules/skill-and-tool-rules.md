# The catalogue the installer writes into the machine rules text

The rule lines `install-extension.sh` ensures in the machine rules text of the agent home,
`~/.pi/agent/MACHINE_RULES.md`. These are the rules that bind the workbench's own skills and the tools it
registers, so they belong to the step that installs the workbench (the reader's word of 2026-11-30). Each line
below is written whole into that text, once; nothing else in it is rewritten or removed. The extension never reads
this file - the live rules texts stay the two files at the agent home, and a rule a run writes at the reader's word
goes into them through `agent_rules`.

## The shape of the list

The list is a catalogue of the situations a run meets, not a store of procedures (the reader's word of 2026-12-02:
«the rules must become a top-level catalogue that says which skills to read in which situations»; the same
shape is asked for the reader's own text). A line names one situation and the one entry skill that carries it, by
the full path of the file the run opens under `~/.pi/agent/packages/pi-workbench/skills/<skill>/SKILL.md`. One
situation carries one entry skill; the skills under an entry skill are named by its own body with their paths -
never by a second rule line - and a skill named only inside an entry skill stays openable by the path that body
gives. A line stating the steps of a procedure the named body already carries is not written here: it stands in
that body, and the body moves through a change.

Beside the catalogue the machine text carries one line a run needs at the step of calling a tool: the bounds of
the script the call is made from, the call that reads a file, and the finding answer for a tool the session was not
shown. A run makes a call of that shape every step, and a shape it has to look up is a shape it guesses at. The
tools a script can reach are not listed there - the finding answer names the one that fits the work, and a shell
step that found nothing names the finding answer back (the reader's words of 2026-12-02: «we take the tool
catalog out of the rules entirely», «bash leaves the rules», «no restriction by tools», which set rules
and left every tool callable). Lines an earlier change wrote into the live text and this list no longer carries are
named in `rules/retired-rule-lines.md`, which `install-extension.sh` reads to take them out.

The reader's own rules - how he wants to be addressed, what a draft costs him, the question he is asked when the
agent cannot answer on its own - are his to write and are named nowhere here.

## The catalogue

- **Any code work the run undertakes - it reads, changes, generates or deletes code in a project, or decides whether a piece of work is a code change at all.** Open the entry skill working-with-code at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md` and follow it from its first step - the need, what this codebase already holds, the standard library and the platform, an installed dependency, one readable line - before the reading that serves the change or any code is written; the run does not read the situation as already held to pass the opening by. A step that only runs an existing command, reads a file to answer a question, or measures the machine's records does not open it.
- **A step that needs more time than one turn answers.** Open the entry skill long-steps-go-to-the-background at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` and follow it.
- **A review of a tool this repository adds.** Work the review through the entry skill review-agent-tools at `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md` and follow it.
- **An instruction that has to be placed.** Weigh the placement through the entry skill place-the-instruction at `~/.pi/agent/packages/pi-workbench/skills/place-the-instruction/SKILL.md` and follow its weighing.
- **Any research the run works - a search, a read, a measurement or a run it does, for an answer it owes or for a decision it makes, material in a checkout, in a document or in the world.** Open the entry skill research-and-analysis at `~/.pi/agent/packages/pi-workbench/skills/research-and-analysis/SKILL.md` and follow it from its first step - the framing, the hypotheses and the search - before the search or reading begins; the run does not read its own material as already held to pass the opening by, and a judgement of how a tool behaves rests on the tool run, not on its declaration alone.
- **An audit of the workbench surface.** Open the entry skill audit-surface at `~/.pi/agent/packages/pi-workbench/skills/audit-surface/SKILL.md` and follow it; the command returns a read-only brief and proposals wait for explicit approval.
