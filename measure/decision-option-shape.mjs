// Which option sets a small decision model can actually rank (row 2.4 of
// a-picked-tool-brings-its-own-description): the tool names a session is offered, against the capability names
// this project's own spec uses. The question is the same shape in both halves - pick one name for a promise -
// and the two halves answer differently.
//
// Not a test: a count, printed for the next reading to compare against.
// Run: bun measure/decision-option-shape.mjs [--endpoint URL] [--model NAME]
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ENDPOINT = process.env.DECISION_ENDPOINT || "http://127.0.0.1:9933/v1/systemone";
const MODEL = process.env.DECISION_MODEL || "Kev-4B-Q4_K_M";
const HERE = import.meta.dirname;

async function ask(state, questions) {
	const t0 = Date.now();
	const res = await fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ model: MODEL, state, questions }) });
	const text = await res.text();
	if (!res.ok) throw new Error("the endpoint answered " + res.status + ": " + text.slice(0, 200));
	return { wall: (Date.now() - t0) / 1000, payload: JSON.parse(text) };
}

function report(label, wants, answers) {
	let ok = 0, in3 = 0;
	const picks = [];
	console.log(label);
	for (const [i, a] of answers.entries()) {
		const ranked = Object.entries(a.probabilities).sort((x, y) => y[1] - x[1]);
		const top3 = ranked.slice(0, 3).map((r) => r[0]);
		const good = ranked[0][0] === wants[i];
		if (good) ok++;
		if (top3.includes(wants[i])) in3++;
		picks.push(ranked[0][0]);
		console.log("  picked " + ranked[0][0].padEnd(28) + ranked[0][1].toFixed(3) + "  want " + wants[i].padEnd(26) + "  " + (good ? "right" : "WRONG"));
	}
	const same = new Set(picks).size === 1;
	console.log("  first pick " + ok + "/" + wants.length + ", wanted name inside the top 3: " + in3 + "/" + wants.length);
	if (same) console.log("  COLLAPSE: the same option was named for every question - " + picks[0]);
}

// Half one: the tools one session of this machine is offered, names only.
const tools = JSON.parse(readFileSync(join(HERE, "tool-choice-catalog.json"), "utf8")).tools;
const toolCrit = {};
for (const t of tools) toolCrit[t.name] = null;
const TOOL_TASKS = [
	{ task: "Read the checklist of an open change and say how many rows are still open", want: "openspec_read" },
	{ task: "Close a finished task row and write down the evidence its Verify line asks for", want: "openspec_close" },
	{ task: "Replace one exact block of text in a source file the run has already read", want: "edit" },
	{ task: "Find every call to console.log across the TypeScript files of a unit", want: "ast_grep_search" },
	{ task: "Read what the machine's services logged in the last minute", want: "journal" },
	{ task: "Restart this session's host so a new tool surface is read by the next process", want: "restart_host" },
	{ task: "Write a new small file the repository does not hold yet", want: "write" },
];
const half1 = [];
let toolTokens = 0;
for (const t of TOOL_TASKS) {
	const { payload } = await ask({ reader_request: t.task }, { pick: { type: "choice", instructions: "Which single tool answers this request?", criteria: toolCrit } });
	half1.push(payload.answers.pick);
	toolTokens = payload.usage.input_tokens;
}
report("tool names (" + tools.length + " options, names only): " + TOOL_TASKS.length + " questions, " + toolTokens + " input tokens", TOOL_TASKS.map((t) => t.want), half1);

// Half two: this project's own capability names, the labels a requirement delta is filed under.
const CAPS = ["agent-instruction-voice", "agent-tool-review", "machine-script-execution", "openspec-subproject-roots", "openspec-workflow-access", "planning-tools", "reader-instruction-routing", "self-review", "session-skill-selection", "spec-shape", "tool-surface-discovery", "workbench-kernel", "work-goal-lifecycle"];
const CAP_PROMISES = [
	{ promise: "A row asked of a change that holds no checklist must write that checklist before adding the row", want: "openspec-workflow-access" },
	{ promise: "The tool text a unit registers is counted and kept inside a bound the unit measures for itself", want: "agent-tool-review" },
	{ promise: "A shell command the agent hands a tool is passed as written, and quoting belongs to the writer", want: "machine-script-execution" },
	{ promise: "The rules the machine comes from one file the extension re-reads, and installed packages hold no rules text", want: "workbench-kernel" },
	{ promise: "A requirement delta is copied whole when it is modified", want: "spec-shape" },
	{ promise: "A deferred tool is findable by a finding call, and the run is told what each way of finding a tool costs", want: "tool-surface-discovery" },
	{ promise: "The reader message that names a live run of the whole system is what authorizes such a row", want: "reader-instruction-routing" },
];
const bare = {};
for (const c of CAPS) bare[c] = null;
const described = {};
for (const c of CAPS) described[c] = "the promises this capability carries in the project's spec";
for (const [label, crit] of [["capability names (13 options, names only)", bare], ["capability names (13 options, each with the same one-line gloss)", described]]) {
	const answers = [];
	let tokens = 0;
	for (const p of CAP_PROMISES) {
		const { payload } = await ask({ project: "pi-workbench, an OpenSpec root whose capabilities are the options", promise: p.promise }, { pick: { type: "choice", instructions: "Which capability of this project carries this promise?", criteria: crit } });
		answers.push(payload.answers.pick);
		tokens = payload.usage.input_tokens;
	}
	report(label + ": " + CAP_PROMISES.length + " questions, " + tokens + " input tokens", CAP_PROMISES.map((p) => p.want), answers);
}