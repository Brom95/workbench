# The catalogue the installer writes into the machine rules text

The rule lines `install-extension.sh` ensures in the machine rules text of the agent home,
`~/.pi/agent/MACHINE_RULES.md`. These are the rules that bind the workbench's own skills and the tools it
registers, so they belong to the step that installs the workbench (the reader's word of 2026-11-30). Each line
below is written whole into that text, once; nothing else in it is rewritten or removed. The extension never reads
this file - the live rules texts stay the two files at the agent home, and a rule a run writes at the reader's word
goes into them through `agent_rules`.

## The shape of the list

The list is a catalogue of the situations a run meets, not a store of procedures (the reader's word of 2026-12-02:
«Правила должны стать верхнеуровневым каталогом, который говорит какие навыки читать в каких ситуациях»; the same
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
step that found nothing names the finding answer back (the reader's words of 2026-12-02: «убираем каталог
инструментов полностью из правил», «bash уходит из правил», «без ограничений по инструментам», which set rules
and left every tool callable). Lines an earlier change wrote into the live text and this list no longer carries are
named in `rules/retired-rule-lines.md`, which `install-extension.sh` reads to take them out.

The reader's own rules - how he wants to be addressed, what a draft costs him, the question he is asked when the
agent cannot answer on its own - are his to write and are named nowhere here.

## The catalogue

- **Writing code.** Open the entry skill working-with-code at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md` and follow it: it states the order a run walks before it writes, what it must not cut for brevity, what it checks before it calls a step done, and which skill to open for the situation it is in - naming each by the full path of its file and opening none of them itself. This line names that one skill; the skills under it are named there.
- **A step that needs more time than one turn answers.** Open the entry skill long-steps-go-to-the-background at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` and follow it: it carries how the run starts the step as a background run of its own session, then goes on with the other work it has, and reads the task's result when it lands. It does not sit polling, and it does not split the step into turns it waits for.
- **The order of an OpenSpec change's steps.** Read the entry skill openspec at `~/.pi/agent/packages/pi-workbench/skills/openspec/SKILL.md` before the change is worked: it names the stage-order skill and the artifact-shape skill and says which of them to read for which stage.
- **A review of a tool this repository adds.** Work the review through the entry skill review-agent-tools at `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md` and follow it: it reviews or writes the tool against what makes it easy for an agent to use.
- **A finished run of this machine.** Run the analysis through the entry skill session-harness-analysis at `~/.pi/agent/packages/pi-workbench/skills/session-harness-analysis/SKILL.md`, and only on the reader's word: the kernel offers no analysis to a run that was not asked for, and what leaves the kernel automatically is a question to the reader and nothing else.
- **An instruction that has to be placed.** Weigh the placement through the entry skill place-the-instruction at `~/.pi/agent/packages/pi-workbench/skills/place-the-instruction/SKILL.md`, and follow its weighing: it names the home it chose with the fact the choice was read from, and says when the sentence belongs to a skill body instead of a rules text.
