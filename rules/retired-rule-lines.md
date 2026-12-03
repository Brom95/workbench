# The rule lines this checkout retires

Each line below is a line a previous change wrote into the machine rules text and this checkout no longer
carries. The `> ` prefix keeps it out of `named_rule_lines` in `install-extension.sh`, which reads only
lines starting with `- `; the installer strips the prefix and removes the matching line from
~/.pi/agent/MACHINE_RULES.md, byte for byte. Five lines stand here: the codemode script line and the tool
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
