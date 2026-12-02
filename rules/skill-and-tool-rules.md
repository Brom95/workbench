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

- **Writing code.** The rules that govern code a run reads, changes, or writes stand in the skill at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md`: the order a run walks before it writes, what it never cuts for brevity, the language code and its comments are written in, how a code pattern is reached by structure, what gate says the step is done, and which skill to open for the situation it is in. This line names that one skill; the skills under it are named there.
- an appeal to the reader - a report while work is in progress or a question through the question tool - goes through the skill at `~/.pi/agent/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md`
- a step that needs more time than one turn answers goes through the skill at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md`
- the order of an OpenSpec change's steps and the shape of what each one writes are read from the entry skill at `~/.pi/agent/packages/pi-workbench/skills/openspec/SKILL.md`, which names the stage-order skill and the artifact-shape skill and says which of them to read for which stage
- a review of a tool this repository adds to an agent's own session is worked through the skill at `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md`
- a finished run of this machine is analysed through the skill at `~/.pi/agent/packages/pi-workbench/skills/session-harness-analysis/SKILL.md`, and only on the reader's word: the kernel offers no analysis to a run that was not asked for, and what leaves the kernel automatically is a question to the reader and nothing else
- an instruction that has to be placed is weighed through the skill at `~/.pi/agent/packages/pi-workbench/skills/place-the-instruction/SKILL.md`, which names the home it chose with the fact the choice was read from
- **Calling a tool.** Work is done in the script: `await tools.<name>({ ...args })`, where `<name>` names a tool this process reports and `{ ...args }` is the shape that tool's own declaration asks for. The script carries no file system, no network, no Node API and no timer: a file of this directory or of another one is read as `await tools.read({ path: "src/app.ts" })`, and the same form carries every other tool the machine hands the script. `text`, `image`, `console.log`, `store`, `load` and `exit` build the answer, and the script states its own bounds on its first line as `// @options: {"max_output_tokens": 10000, "timeout_ms": 60000}`. A tool the session was not shown is asked for with `await tools.find_tool({ query })`, which answers up to three tools that fit the work or says that none fits; no second finding call and no list of tools stands in this text. Ask it before the work is written another way: any piece of work goes through the finding answer first, and only after that answer says no tool fits does the run take the shell or a name it remembers. Write every call the way the tool's own declaration asks for it - the name this process reports, the arguments that declaration names, an action word it accepts.
