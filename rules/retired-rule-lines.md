# The rule lines this checkout retires

Each line below is a line a previous change wrote into the machine rules text and this checkout no longer
carries. The `> ` prefix keeps it out of `named_rule_lines` in `install-extension.sh`, which reads only
lines starting with `- `; the installer strips the prefix and removes the matching line from
~/.pi/agent/MACHINE_RULES.md, byte for byte. Eleven lines stand here: the codemode script line and the tool
door line, retired by 2026-12-02-the-codemode-description-stands-in-the-rules-alone; the grown line about
calling a tool, which 2026-12-02-one-finding-door-answers-a-wrong-or-missing-tool-call rewrote and
2026-12-03-find-tool-three-results-ranked-by-declaration retired because it named one tool where the
finding answer now names up to three; and the line about calling a tool as it stood in the machine rules
text, retired by the-standing-prompt-carries-the-call-shape-when-codemode-stands because the shape of a
call written from a script now stands in the standing text the machine composes; and the line routing an
appeal to the reader to a shipped skill, retired by the-appeal-to-the-reader-leaves-the-shipped-package
because how the reader is spoken to is his own rule and no machine text carries it.

> - every tool call a run makes goes through a codemode script: the script is an async function body with no file system, no network, no Node API and no timer, 
> - a tool the run was not shown is reached through the door in the same script, cheapest call first: `await tools.find_tool({ query })` answers exactly one too

> - **Calling a tool.** Work is done in the script: `await tools.<name>({ ...args })`, where `<name>` names a tool this process reports and `{ ...args }` is the shape that tool's own declaration asks for. The script carries no file system, no network, no Node API and no timer: a file of this directory or of another one is read as `await tools.read({ path: "src/app.ts" })`, and the same form carries every other tool the machine hands the script. `text`, `image`, `console.log`, `store`, `load` and `exit` build the answer, and the script states its own bounds on its first line as `// @options: {"max_output_tokens": 10000, "timeout_ms": 60000}`. A tool the session was not shown is asked for with `await tools.find_tool({ query })`, which answers the one tool that fits the work or says that none fits; no second finding call and no list of tools stands in this text. Ask it before the work is written another way: any piece of work goes through the finding answer first, and only after that answer says no tool fits does the run take the shell or a name it remembers. Write every call the way the tool's own declaration asks for it - the name this process reports, the arguments that declaration names, an action word it accepts.

> - **Calling a tool.** Work is done in the script: `await tools.<name>({ ...args })`, where `<name>` names a tool this process reports and `{ ...args }` is the shape that tool's own declaration asks for. The script carries no file system, no network, no Node API and no timer: a file of this directory or of another one is read as `await tools.read({ path: "src/app.ts" })`, and the same form carries every other tool the machine hands the script. `text`, `image`, `console.log`, `store`, `load` and `exit` build the answer, and the script states its own bounds on its first line as `// @options: {"max_output_tokens": 10000, "timeout_ms": 60000}`. A tool the session was not shown is asked for with `await tools.find_tool({ query })`, which answers up to three tools that fit the work or says that none fits; no second finding call and no list of tools stands in this text. Ask it before the work is written another way: any piece of work goes through the finding answer first, and only after that answer says no tool fits does the run take the shell or a name it remembers. Write every call the way the tool's own declaration asks for it - the name this process reports, the arguments that declaration names, an action word it accepts.

> - an appeal to the reader - a report while work is in progress or a question through the question tool - goes through the skill at `~/.pi/agent/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md`

> - **Writing code.** The rules that govern code a run reads, changes, or writes stand in the skill at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md`: the order a run walks before it writes, what it never cuts for brevity, the language code and its comments are written in, how a code pattern is reached by structure, what gate says the step is done, and which skill to open for the situation it is in. This line names that one skill; the skills under it are named there.
> - a step that needs more time than one turn answers goes through the skill at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md`
> - the order of an OpenSpec change's steps and the shape of what each one writes are read from the entry skill at `~/.pi/agent/packages/pi-workbench/skills/openspec/SKILL.md`, which names the stage-order skill and the artifact-shape skill and says which of them to read for which stage
> - a review of a tool this repository adds to an agent's own session is worked through the skill at `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md`
> - a finished run of this machine is analysed through the skill at `~/.pi/agent/packages/pi-workbench/skills/session-harness-analysis/SKILL.md`, and only on the reader's word: the kernel offers no analysis to a run that was not asked for, and what leaves the kernel automatically is a question to the reader and nothing else
> - an instruction that has to be placed is weighed through the skill at `~/.pi/agent/packages/pi-workbench/skills/place-the-instruction/SKILL.md`, which names the home it chose with the fact the choice was read from
