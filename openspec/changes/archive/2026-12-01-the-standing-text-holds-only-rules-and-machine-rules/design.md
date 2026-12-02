# Design

## 1. The composed text is the rules blocks and the working-directory line

`composeStandingPrompt` keeps its two marked blocks and the line that names the directory a run stands in. The preamble sentence, the tool-calling section, the finding-door section, the skills section and the project-instructions section are not composed. Rejected: keeping the sections and instead forbidding the duplicate rule lines - the reader's word names the rules text as the place this content lives, and a rule the run reads as a rule is the one a run follows.

## 2. The way to call a tool becomes machine rule lines

Three lines carry what the two composed sections said: the script is an async function body with no file system, network, Node API or timer, and its answer is built from the helpers the machine names; a tool - `read`, `bash`, `edit`, `write` and every tool the machine registers - is called from that script as `await tools.<name>({ ...args })`, with `await tools.read({ path: "src/app.ts" })` as the shape a run copies; a script states its own bounds on its first line. The lines the machine rules already hold stay and are extended rather than replaced, so the rule is handed once.

## 3. The rules name the call form a script actually writes

The standing rules name `await tools.find_tool({ query })`, not `await find_tool({ query })`. Measured in this session: the second answered "find_tool is not defined", the first answered with one tool. Rejected: giving `find_tool` a global name inside the script so the old sentence becomes true - the machine already states one shape for reaching a registered tool, and a second shape for one tool is the kind of exception a run has to remember.

## 4. The finding answer keeps the bash floor

`find_tool` answers bash when no tool it can rank answers the work asked. Measured today: a request about playing a sound answered `python { code, timeout }` and a request about listing a directory answered `agent_files { surface, action }`; the requirement "The finding answer names one tool or names bash" already stands in `tool-surface-discovery`, so this is a code fix behind an existing requirement, not a new one. Rejected: teaching the chooser to answer bash for anything shell-shaped - the floor is for work no tool answers, and a floor that fires early hides the tools that do answer.

## 5. A skill route is a rule line, and an empty situation composes nothing

The route lines the machine reads out of its rules text stay lines of that text: the situation, the entry skill, the path of the file the run opens. No skills section and no heading is composed, and when no situation of the project carries a skill nothing is composed in its place - the run is not handed a sentence saying that there is nothing to hand it. Rejected: a shorter heading or a one-line filler; both are text no rule asked for.

## 6. Project rules are read from AGENTS.md, not injected

The composition stops taking the host's project-instruction text. A machine rule names the place instead: a project's rules stand in its `AGENTS.md` files; a run reads the file of the root it works in before working there, and writes a project rule it is asked to write into that file. Rejected: keeping the injected text as a third marked rules block - the reader's rule is about where project rules live and how a run reaches them, and the injected copy is the second copy the machine already refuses.

## 7. The project root's AGENTS.md goes, its two unique lines go to the units

`<workspace>/pibot_project/AGENTS.md` holds three lines. One - the row that asks for a live or end-to-end run - already stands in `pi-workbench/AGENTS.md` and `pibot/AGENTS.md` and is not copied a third time. The other two, about an end-to-end test needing a scenario it can reach and about OpenSpec standing in the units rather than above them, move into the two unit files, which hold the code the lines bind. Rejected: keeping a rules file at a root that holds no code and no OpenSpec root of its own.
