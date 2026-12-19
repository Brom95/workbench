// units/workbench/standing-prompt.js - the standing text a run of this machine is greeted with, whole.
// Row 3.2 of the-system-prompt-holds-rules-not-tool-or-skill-lists, under the reader's words of 2026-11-30:
// "We replace the prompt whole; I want the agent to know only the rules we tell it" and "the most important thing:
// we must have a description of using codemode and of finding the right tools". The composed text is
// handed to the harness as its forced prompt (docs/extensions.md, before_agent_start: "Returning systemPrompt, or
// setting forceSystemPrompt, replaces the whole prompt for the run: every provider receives the forced text as its
// leading system prompt (a cache miss when it changes), and the session transcript keeps recording the structured
// sections"), so what the harness would have contributed - its preamble, its tool snippet list, its rules bullets,
// its docs block, the skills block and project_context - is written here or reaches the run nowhere.
//
// The rules part keeps the mark the rules unit writes (kernel.js, RULES_MARK_OPEN and RULES_MARK_CLOSE), because a
// rule that moved mid-session reaches the run through the payload patch of before_provider_request, and that patch
// finds the block by its mark.

import { join } from "node:path";
import { baseCallMismatchOf, markedRulesBlock, markedMachineRulesBlock, routeDuplicatesOf, rulesReadingsOf, skillRoutesOf, skillsListedFor } from "./kernel.js";
import { SCRIPT_ONLY_MODE, modeFromHarness } from "./unit-support-core.js";

// callingAToolText and findingAToolText stood here: composed sentences about how a script is called and how a tool
// is found, naming read, bash, edit, write, find_tool, searchTools, describeTool, describeNamespace and ALL_TOOLS.
// Nothing composed them since row 1.2 and row 3.1 of the-standing-text-holds-only-rules-and-machine-rules, and row
// 2.2 of the-codemode-description-stands-in-the-rules-alone took the last copy of that content out of this file:
// one line of the machine rules text and the description of the script door (units/workbench/declaration-carrier.js)
// carry it now, and the reader's word of 2026-12-02 keeps the tool names out of every other standing text.

// Row 1.2 and row 3.1 of the-standing-text-holds-only-rules-and-machine-rules took the skills part and the project
// instructions part out of the composed text: a route line stands inside the machine rules text it was read from,
// and the instructions of a project reach a run through the AGENTS.md file the run reads (row 4.1).

// Row 1.1 of the-standing-prompt-carries-the-call-shape-when-codemode-stands, on the reader's word of 2026-12-02:
// the shape of a call written from a script stands in a part of the standing text, beside the two marked rules blocks
// and in no rule line. It names two calls only - the one a script writes to read a file and the one it writes for the
// finding answer - because no composed standing text may name a tool the session is not shown (agent-instruction-voice).
export const CALL_SHAPE_HEADING = "## Writing a call from a script";

const CALL_SHAPE_LINES = [
	"The body of the script is raw JavaScript - the body of one async call, not JSON and not a fenced block. It carries",
	"no file system, no network, no timer and no Node API: every piece of work this machine can do arrives through a",
	// The call that reads a file is kept whole on its own line: the kernel reads a call a script writes out of
	// a backtick span (units/workbench/kernel.js, StandingCallSpansOf), and a call split over two lines is no span.
	// Row 1.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills names the slice arguments beside it.
	"call the script writes, and a file of this directory or of another one is read as",
	"`await tools.read({ path: \"src/app.ts\" })` - a whole file, or from `offset` for `limit` lines.",
	"",
	// Row 1.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04
	// that the base calls get a plain description of where they are used, with their arguments written in script
	// form. The argument names are read off the declarations themselves (pi 1.8.0, dist/core/tools: grep
	// { pattern, path, glob, ignoreCase, literal, context, limit }, find { pattern, path, limit }, ls { path, limit },
	// bash { command, timeout }, read { path, offset, limit }, write { path, content }, edit { path, edits }) - the
	// harness hands this process those names but answers no parameter list for them (find_tool action surface,
	// 2026-12-04), so the shapes are stated where the machine states shapes. One call per span: a span broken over
	// two lines is no span to the reading.
	"Write every call the way the tool's own declaration asks for it - the name this process reports, the arguments",
	"that declaration names, an action word it accepts. One call is written `await tools.<name>({ ...args })`, where",
	"`<name>` names a tool this process reports and `{ ...args }` is the shape that declaration asks for. A tool the",
	"session was not shown is asked for with `await tools.find_tool({ query })`, which answers up to three tools that",
	"fit the work or says that none fits.",
	"",
	// Row 2 of the-standing-text-says-the-run-does-not-see-all-tools, under the reader's words of 2026-12-12:
	// «the agent must be told that it does not see all the tools» - the reader saw a run refuse an internet
	// search because it did not search for the tool, and several sessions in a row have ignored the wording
	// beside it. The finding route names the call for a tool the session was not shown but nowhere states
	// that the session's list is not the whole surface, so the run reads absence from its own list as
	// absence of the tool. The sentence names no tool, carries no figure and adds no call span: the call
	// shape stands once, and no composed standing text names a tool the session is not shown.
	"The tools the session was shown are not all the tools the machine carries: a tool missing from the",
	"session's list is not a tool the machine does not carry, and the finding answer is asked for it",
	"before any refusal or a call the run remembers takes its place.",
	"",
	// Row 1.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04
	// that the base calls get a plain description of where they are used, with their arguments written in script
	// form. The argument names are read off the declarations themselves (pi 1.8.0, dist/core/tools: grep
	// { pattern, path, glob, ignoreCase, literal, context, limit }, find { pattern, path, limit }, ls { path, limit },
	// bash { command, timeout }, read { path, offset, limit }, write { path, content }, edit { path, edits }) - the
	// harness hands this process those names but answers no parameter list for them (find_tool action surface,
	// 2026-12-04), so the shapes are stated where the machine states shapes. One call per span: a span broken over
	// two lines is no span to the reading, and the block stands after the generic call shape so the part names the
	// shape before it names the calls.
		"These are the calls a script of this machine writes on nearly every turn, each written the way a script writes",
	"it and with the arguments its own declaration carries: `await tools.bash({ command, timeout })` runs one command",
	"in the working directory, `await tools.write({ path, content })` writes a whole file, `await tools.edit({ path, edits })`",
	"changes one file by exact text replacement, `await tools.python({ code, timeout })` runs python the way bash runs",
	"a command, `await tools.grep({ pattern, path, glob, ignoreCase, literal, context, limit })` searches text through",
	"files, `await tools.find({ pattern, path, limit })` finds a file by the name it is written with, and",
	"`await tools.ls({ path, limit })` lists a directory. Where one of these answers the work, the run writes it from",
	"the script; the shell call is what shell work goes to when no narrower call answers it.",
	"",
	"Ask it before the work is written another way: any piece of work goes through that finding answer first, and",
	"only after it says no tool fits does the run take the shell or a name it remembers.",
	"",
	// Row 2.2 of the-finding-door-reads-cyrillic-and-the-door-names-its-globals, on the reader's review of the codemode
	// docs of 2026-12-18: the part named the calls and no global, so a run read the door as tool calls only and never
	// reached for the text and image outputs, the console block, the exit or the store/load pair a script holds. The
	// lines name no call span: a global is no tools. span, and the call-span guard keeps reading the nine spans.
	"Alongside the calls, the script holds the globals this door gives every script. `text(value)` and a top-level",
	"`return` are the way an answer comes back - only what travels through them reaches the model. `console.log(...)`",
	"collects in one block after the rest. `image(value)` adds an image to the answer and names the temp file each",
	"image is saved to. `exit()` ends the script. `store(key, value)` and `load(key)` keep a small JSON value across",
	"the scripts of this session, for what a later script of the run must still hold.",
	"", 
	// Row 1.1 of the-call-shape-holds-the-habits-the-session-paid-for, on the reader's word of 2026-12-05 that the
	// description of codemode is this machine's and both habits stand: the session of that day paid a re-run for a
	// result printed by a plain string conversion - read as [object Object] - and for a text search written as a
	// pattern and refused for a brace and quotes the pattern reading did not escape. The sentence names the flag and
	// no second call span: a call shape stands once in the composed text (call-shape-stands-once), so the search
	// habit points at the flag among the search call's own arguments instead of writing the call a second time.
	"A search for text a script carries - a sentence, a quoted argument, a shape with braces or quotes - is written",
	"with the search call's own literal flag - `literal: true` among the arguments its declaration names - because",
	"the pattern reading refuses a brace or a quote it did not escape.",
	"",
	"A call that is malformed, refused for its arguments, or read as the wrong kind raises an error, and the text of",
	"that error is what the script continues from - it names the shape that broke or the arguments the tool accepts.",
	"A call the script never awaited is lost, and one still running when the script ends is aborted.",
	// Row 2.2 of the same change: what a failed script leaves behind - the partial output stands, the calls made are
	// not undone, and Promise.allSettled() is the reading that keeps the answers of the calls that succeed.
	"A script that fails keeps its partial output, and the calls it already made are not undone; `Promise.allSettled()`",
	"keeps the answers of the calls that succeed.",
	"", 
	"A call's answer is a value the script prints: it is read with `JSON.stringify(...)` so its shape is read whole,",
	"because a plain string conversion of an object answer prints [object Object] and the script reads nothing of",
	"the answer it paid for.",
	"",
	"A long answer goes to a file the script writes, and the call carries the path it wrote. The script states its",
	"own bounds on its first line: `// @options: {\"max_output_tokens\": 10000, \"timeout_ms\": 60000}`. `max_output_tokens`",
	// Row 2.2 of the same change: the bounds the line carries - the output default with the cut a long answer takes
	// and the temp file it keeps its full text in, and the timeout as the hard deadline it is, unset by default.
	"stands at 10000 by default: an answer longer than it keeps its head and its tail, and the full text goes to a",
	"temp file the answer names. `timeout_ms` is a hard deadline for the whole script, the wait for a free worker",
	"included, and is unset by default - work that runs long sets no short deadline on it.",
	"",
	// Row 2.2 of the same change: the memory bound and the door that runs no script inside a script, both stated in
	// the docs page of 2026-12-18 and named nowhere in the part before it.
	"The script holds 256 MB of memory and cannot run another script through this door; large data is written to a",
	"file with a call rather than held in the script."
];

// Row 3.1 of a-repl-door-the-codemode-block-names, decision 4: the door envelope is door-specific - what the body
// of a call is, which globals the door gives, what bounds it holds - while the call discipline (the shape a call
// takes, the base calls, the habits the session paid for) stands under both doors. The envelope blocks are cut
// from the one CALL_SHAPE_LINES array by the lines that open them, so every line keeps its one copy and the
// built-in door's text is byte for byte what it was; the repl variant composes the repl envelope beside the same
// discipline. A session on on or only sees the description it sees today.
function callShapeLineOpening(prefix) {
	const index = CALL_SHAPE_LINES.findIndex((line) => line.startsWith(prefix));
	if (index === -1) {
		throw new Error("standing prompt: the call-shape lines hold no line opening with " + JSON.stringify(prefix));
	}
	return index;
}

// The index just past the blank line that closes the block opened at start: a block not closed by a blank line
// is a drift this reading refuses rather than composes over.
function callShapeBlockEnd(start) {
	if (CALL_SHAPE_LINES[start + 1] !== "") {
		throw new Error("standing prompt: the call-shape block at line " + start + " is not closed by a blank line");
	}
	return start + 2;
}

// Each block end anchors on the block's last line - the blank line that closes the block stands after it.
const callShapeBodyEnd = callShapeBlockEnd(callShapeLineOpening("`await tools.read("));
const callShapeGlobalsStart = callShapeLineOpening("Alongside the calls");
const callShapeGlobalsEnd = callShapeBlockEnd(callShapeLineOpening("the scripts of this session"));
const callShapeBoundsStart = callShapeLineOpening("A long answer goes to a file");

// The discipline is what the envelope leaves out: the lines between the body paragraph and the globals paragraph,
// and the lines between the globals paragraph and the bounds paragraph.
const CALL_DISCIPLINE_LINES = [
	...CALL_SHAPE_LINES.slice(callShapeBodyEnd, callShapeGlobalsStart),
	...CALL_SHAPE_LINES.slice(callShapeGlobalsEnd, callShapeBoundsStart),
];

// Row 3.1 of a-repl-door-the-codemode-block-names, decision 4: the repl variant of the door description. Every
// sentence is measured in the vendored core the door runs on: the cell and its captured console (node-repl-child.mjs
// - the context's console arrives over IPC in exact call order, and the value a cell ends on carries no answer),
// the discovery globals (tools-proxy.mjs, DISCOVERY_GLOBALS), the memory bound and its reset notice
// (repl-memory.ts, DEFAULT_MAX_MEMORY_MIB, and design decision 5), the per-cell timeout (node-repl.ts,
// DEFAULT_CELL_TIMEOUT_SECONDS - the timeout answer names the bound and says the REPL state was preserved).
const REPL_DOOR_LINES = [
	// The opening names the door and its input before anything about the cell's interior. pi's built-in codemode
	// description opens the same way - "Run JavaScript in a sandbox: the input is the raw body of an async function
	// (not JSON, no code fence)" - and names the tool and its parameter. This variant used to open inside the cell,
	// so a run reading it wrote `await tools.bash(...)` as a call of the session instead of as the body of one:
	// measured 2026-12-18 in the session that found this, where four calls were sent under that name and the harness
	// answered each that no tool of that name stands declared.
	// "the raw body" is not borrowed from the built-in's opening: there the input IS the body of an async function
	// and `return` answers, while a cell here is not wrapped in one and a top-level `return` is a syntax error
	// (measured 2026-12-18: `return 41+1` throws Illegal return statement out of the vendored child). So the cell
	// is named as what it is and the answer is what the cell prints, the way the paragraph below already says.
	"This tool is the session's script door and answers under the name `codemode`, whose one parameter `code` takes the",
	"raw JavaScript source of a single cell - not JSON and no code fence. The cell is not wrapped in a function, so a",
	"top-level `return` is a syntax error. The calls written below are written inside that source and are not tool calls",
	"of the session. This machine's REPL door runs that source as a cell in a persistent REPL: the REPL stands between the",
	"calls of the session, a later call reads the value an earlier call defined and no re-declaration is needed, a name a",
	"cell declared stands declared in the cells that follow - re-declaring it is an error, so each cell names its",
	"own - and top-level await stands. The answer comes back as what the cell prints: the REPL captures the console",
	"in exact call order, and a value a cell ends on carries no answer of its own.",
	"",
	// Measured 2026-12-18, two fresh sessions run through `pi -p` against the description above: asked for the
	// working directory and the node version, and asked to print this door's own description, both sent a call named
	// `tools.bash` and `tools.codemode`. Neither was refused for a wrong argument - both named a tool that is not
	// declared, because the only tool declared in such a session is this one (measured in the same pass: a fresh
	// session answers that its declared tools are `codemode`, and one quotes the 512 MiB bound and the `code`
	// parameter out of this text, so the text reaches the model and the model still writes the shape below). So the
	// shape is denied by name where the model meets it, and the one callable name stands in its place.
	"No tool of this session is named `tools.bash`, `tools.read` or `tools.codemode`: a name of that shape is not",
	"declared here and a call of it reaches nothing. The one tool this session declares is `codemode`, and every tool",
	"of the session is reached from inside its cell, never from the request itself.",
	"",
	"Beside the calls the REPL holds the globals every cell gets: `tools` calls the host tools by name and",
	"`ALL_TOOLS` lists the whole surface; the discovery globals `api`, `searchTools`, `describeTool` and",
	"`describeNamespace`, answering from the catalog the host synced: a tool the session was not shown is asked for",
	"through them - `await searchTools(...)` searches the catalog and `await api(\"name\")` shows the API a name may",
	"mean - before any refusal or a call the run remembers takes its place.",
	"",
	"An ordinary tool call is one operation and keeps nothing: the next starts clean, with no memory of the last.",
	"The REPL holds global variables across the session - a variable, a function or an import a cell declares once",
	"stands in every cell after - and several steps combine in one cell, a loop or a value handed from one to the",
	"next, instead of a fresh call per step. The work stands in one place, reaching the host tools through `tools`.",
	// The queueing sentence (the-repl-door-queues-a-second-call): the runtime chains the session's cells, so two
	// calls of one turn run one after the other in the same REPL instead of the second meeting the busy refusal.
	"The calls of one turn run one after the other in the same REPL: a second call waits for the first and both see",
	"the state the first left.",
	"",
	"The REPL keeps a memory bound of 512 MiB by default, settable in the codemode block. A call that pushes the",
	"REPL over its bound resets it: the answer carries the notice naming the reason, and the next call runs in a",
	"fresh REPL. The working directory changing and the environment configuration changing reset it the same way.",
	// Row 2.1 of the-codemode-door-honours-the-options-line: "its own timeout" becomes reachable with the door's
	// reading of the cell's first-line marker, so the paragraph names the way to it - a cell that waits for the
	// user names its wait. The built-in variant carries the built-in door's own marker teaching and stays as it is.
	"One call is bounded by its own timeout or 300 s by default: a cell that waits - a question held for the user -",
	"names its wait on its first line, `// @options: {\"timeout_ms\": 86400000}`, the one field this door carries.",
	"The bound that stops a call answers as cut, names the timeout, and says the REPL kept the state the cell reached.",
	"",
	// The held-process paragraph (the-cell-holds-its-own-processes): the cell's own reach is stateful - measured
	// 2026-12-19 in the live session, scratch/repl-held-process-pattern.mjs: a shell spawned in a cell variable
	// stood across two door calls with its directory, its exported environment and a background job alive. The
	// sentence teaches the capacity and names the wiring a held process needs; no tool surface ships with it.
	"A process the cell spawns - a shell, an interpreter, a worker - stands in a variable the REPL keeps between",
	"calls: a later cell reads it back, with the directory, environment and jobs it carried. A reset clears the",
	"held processes with its notice. The wiring a held process needs is one pattern:",
	"a marker written after each command, a timeout around the wait, and a buffer read back whole.",
	"",
	// The env-directory sentence (the-repl-door-carries-a-persistent-env-directory): the machine's one persistent
	// package directory stands under the agent home and the child exports it as $REPL_ENV (node-repl-child.mjs);
	// bare specifiers resolve against its node_modules ahead of the project's (the child's registerHooks resolve).
	"A package the cell installs under `$REPL_ENV` - the session's persistent package directory - stands across",
	"the REPL's resets and across sessions, and imports bare from any cell.",
	// The container framing (the reader's words of 2026-12-19): work with the door's entities is work with
	// containers of state that change - the agent chooses the container and with it the syntax its state is read and
	// rewritten with - and rewriting is the runtime's own property, not the door's guard: the runtime's own semantics
	// decide, and that is none of the door's concern. Measured 2026-12-19 in the live js child: assignment rewrites
	// a declared name - a `const` name included - while re-declaring it stays the language's SyntaxError; python and
	// bash rewrite natively. The framing covers the parent runtime and the runtimes the cell spawns alike. The
	// built-in variant carries none of it and stays byte for byte what it was.
	"A runtime is a container of state - the js REPL the session runs in and the python and bash children the cell",
	"spawns alike. What a cell leaves behind - a variable, an import, a process it holds - stands in its container",
	"across the session's calls, and a later cell reads and rewrites it as in that language's interactive interpreter.",
	"Rewriting is the runtime's own property, not the door's rule: the door adds no restriction of its own, and each",
	"container rewrites what it holds the way its runtime does. The cell's `runtime` argument chooses the container",
	"and, with it, the syntax its state is read and rewritten with: `js` (the default) keeps the tool bridge and the",
	"discovery globals; `python` and `bash` carry no bridge - the agent writes its own tools in that language. Each",
	"container is its own persistent child, spawned on its first cell: its state is its own, its calls queue one after",
	"the other, and calls to different containers run side by side.",
];

const REPL_CALL_SHAPE_LINES = [...REPL_DOOR_LINES, ...CALL_DISCIPLINE_LINES];

export function callShapePartOf(door = "builtin") {
	const lines = door === "repl" ? REPL_CALL_SHAPE_LINES : CALL_SHAPE_LINES;
	return CALL_SHAPE_HEADING + "\n\n" + lines.join("\n");
}

// Row 3.1 of the-standing-prompt-carries-the-call-shape-when-codemode-stands: the text the script door's own
// description is filled from is the same text the standing prompt composes - one reading, no second copy of the rule.
// Row 3.1 of a-repl-door-the-codemode-block-names: under repl the door's own description is the repl variant.
export function standingCallShapeTextOf(deps) {
	const reading = callShapeReadingOf(deps);
	if (!reading.scriptCall) return "";
	return reading.raw === "repl" ? callShapePartOf("repl") : callShapePartOf();
}

// Row 1.2: the mode reading the composition is allowed to write a call-shape part from. An empty answer from the
// host is no reading, and nothing here guesses a mode the host did not report.
function callShapeReadingOf(deps) {
	const raw = String((typeof deps.sessionMode === "function" ? deps.sessionMode() : "") || "").trim();
	if (raw === "") return { held: false, scriptCall: false, raw: "" };
	return { held: true, scriptCall: modeFromHarness(raw) === SCRIPT_ONLY_MODE, raw };
}

// Row 1.3 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the weigh the composition runs on the
// part it just composed. The names the process does not report are logged, never trimmed out of the text - a
// prompt that changed with the tool surface would be a different prompt for every session of one machine.
function weighBaseCallsAgainstTheProcess(deps, partText) {
	const inventory = typeof deps.sessionToolInventory === "function" ? deps.sessionToolInventory() : null;
	const reported = inventory && Array.isArray(inventory.registered) ? inventory.registered.map((entry) => String(entry && entry.name)) : null;
	const missing = baseCallMismatchOf(partText, reported);
	if (missing.length === 0) return 0;
	deps.log("standing prompt: " + missing.length + " base call named without the process reporting it: " + missing.join(", ") + " - the composed text stands as written, the machine names the reading instead");
	return missing.length;
}

// The whole greeting. An empty rules text composes nothing: the machine leaves the prompt to the harness, which is
// the rollback path design.md row 2 keeps.
export function composeStandingPrompt(input) {
	const rulesText = String(((input && input.rulesText) || "")).trim();
	if (rulesText === "") return "";
	// Row 1.2 of the-standing-text-holds-only-rules-and-machine-rules, on the reader's words of 2026-12-01: the
	// standing text is the reader's rules and the machine rules text, plus the directory the run works in. What the
	// removed sections said stands in the machine rules text as rule lines (rows 2.1, 2.2 and 3.1 of that change).
	const parts = ["## Rules", rulesText];
	// Row 1.1: the call-shape part is handed in by the reading that measured the mode (row 1.2), and stands beside the
	// two rules blocks - inside neither of them, so a rules text that moved mid-session still patches its own block.
	const callShape = String((input && input.callShapeText) || "").trim();
	if (callShape !== "") parts.push(callShape);
	const cwd = String((input && input.cwd) || "");
	if (cwd !== "") parts.push("Working directory: " + cwd);
	return parts.join("\n\n");
}

// The run-start handler: compose, then force. The composition reads the held rules reading, so it costs no second
// reading of the rules file (the-standing-rules-are-watched-not-re-read-every-run).
export function standingPromptReplacement(deps) {
	return async (event) => {
		const options = event && event.systemPromptOptions;
		if (!options || typeof options !== "object") return "skipped: no prompt options in the event";
		let rulesBlock = "";
		let machineBlock = "";
		let machineText = "";
		try {
			rulesBlock = markedRulesBlock(deps);
		} catch {
			rulesBlock = "";
		}
		// Row 1.1 of rules-carry-routes-and-machine-rules-stand-alone: the machine's own rules text arrives as its own
		// marked block, and row 2.1 reads its route lines out of it for the skills part of this text.
		let readerText = "";
		let readerPath = "";
		let machinePath = "";
		try {
			const readings = rulesReadingsOf(deps);
			machineText = readings.machine.text;
			machinePath = String(readings.machine.livePath || "");
			readerText = readings.reader.text;
			readerPath = String(readings.reader.livePath || "");
			machineBlock = markedMachineRulesBlock(deps);
		} catch {
			machineBlock = "";
		}
		const dirs = [join(String(deps.agentHome()), "skills")];
		if (typeof deps.sourceRoot === "function") {
			try { dirs.push(join(String(deps.sourceRoot()), "skills")); } catch { /* the agent home alone is enough */ }
		}
		// Row 1.4 of the-machine-rules-stand-as-a-catalogue: both live rules texts stand as catalogues, so the
		// reading that looks for a situation named twice reads the reader's text beside the machine's.
		const listed = skillsListedFor(deps, dirs);
		const routes = skillRoutesOf(machineText, listed).map((route) => ({ ...route, rulesText: machinePath }))
			.concat(skillRoutesOf(readerText, listed).map((route) => ({ ...route, rulesText: readerPath })));
		const duplicates = routeDuplicatesOf(routes);
		// Row 3.1 of the-standing-text-holds-only-rules-and-machine-rules: the route lines stand in the machine rules
		// text they were read from, so a situation named twice is said in the machine's own log rather than patched
		// into the text a run is greeted with.
		if (duplicates.length > 0) {
			deps.log("standing prompt: " + duplicates.length + " situation(s) named by two route lines - " + duplicates.map((dupe) => dupe.situation + ": " + dupe.lines.map((line, index) => line + " (from " + (dupe.rulesTexts && dupe.rulesTexts[index] ? dupe.rulesTexts[index] : "the machine rules text") + ")").join(" | ")).join("; ") + " - one situation carries one entry skill, and the machine names the pair instead of choosing between them");
		}
		// Row 1.2 of the-standing-prompt-carries-the-call-shape-when-codemode-stands: the part stands only on a read
		// mode. The host's own answer is deps.sessionMode() (pi's codemode.mode); the empty answer is no reading at all,
		// and the decision this extension makes from a read value is the one buildTools makes (modeFromHarness ->
		// SCRIPT_ONLY_MODE, units/workbench/index.ts:3378).
		const mode = callShapeReadingOf(deps);
		const scriptCallMode = mode.scriptCall;
		// Row 3.1 of a-repl-door-the-codemode-block-names: the door the session runs under names the description -
		// a repl session is met with the repl variant of the door description (decision 4).
		const door = mode.raw === "repl" ? "repl" : "builtin";
		const text = composeStandingPrompt({
			rulesText: [rulesBlock, machineBlock].filter((block) => block !== "").join("\n\n"),
			callShapeText: scriptCallMode ? callShapePartOf(door) : "",
			cwd: options.cwd,
		});
		// Row 1.3 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the part names the machine's base
		// calls, and the composition weighs them against the calls this process reports. The text a run is greeted with
		// is left as written - a prompt that changed with the tool surface would be a different prompt for every
		// session, paid as a cache miss on every request - and the mismatch is named in the machine's own log.
		if (scriptCallMode) weighBaseCallsAgainstTheProcess(deps, callShapePartOf(door));
		if (!scriptCallMode) {
			deps.log("standing prompt: no call-shape part composed - " + (mode.held ? "the host reports " + JSON.stringify(mode.raw) + ", not the mode a run writes its calls from a script in" : "the host answered nothing about its own tool mode, and the machine does not guess one"));
		}
		if (text === "") {
			deps.log("standing prompt: nothing composed, the harness prompt stands");
			return "skipped: nothing to compose";
		}
		options.forceSystemPrompt = text;
		deps.log("standing prompt: forced " + text.length + " characters as the whole system prompt, " + rulesBlock.length + " of them the rules block");
		return "forced";
	};
}
