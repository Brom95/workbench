// The reader's question of 2026-11-28: can a small decision model pick the right tool for a task often enough
// that the tool descriptions no longer have to sit in the main context? Measured here, not argued.
//
// Not a test: a count, printed for the next reading to compare against. It asks the decision service this
// machine stands (llama.cpp router, --models-dir, port from DECISION_PORT or 9933) one choice question per task,
// over the whole catalog of tools a session is offered, and reports the pick, the probability behind it, the
// wall time and the input tokens the endpoint charged.
//
// Run: bun measure/decision-tool-choice.mjs [--catalog measure/tool-choice-catalog.json] [--variant sentences|names|both] [--shuffle]
import { readFileSync } from "node:fs";
import { join } from "node:path";

const MODEL = process.env.DECISION_MODEL || "Kev-4B-Q4_K_M";

const argv = process.argv.slice(2);
function flag(name, dflt) {
	const at = argv.findIndex((a) => a.startsWith("--" + name));
	if (at === -1) return dflt;
	return argv[at + 1] && !argv[at + 1].startsWith("--") ? argv[at + 1] : true;
}

const catalogPath = flag("catalog", join(import.meta.dirname, "tool-choice-catalog.json"));
const variant = String(flag("variant", "sentences"));
const shuffle = Boolean(flag("shuffle", false));
const catalog = JSON.parse(readFileSync(catalogPath, "utf8")).tools;

// The tasks a run of this project actually meets, each with the tool this project's own rules name as the right
// one to answer it. Alternatives the rules allow are named too, so a pick is not called wrong for being allowed.
const TASKS = [
	{ task: "Read the checklist of an open change and say how many rows are still open", expected: "openspec_read", allowed: ["openspec_work"] },
	{ task: "Close a finished task row and write down the evidence its Verify line asks for", expected: "openspec_close", allowed: [] },
	{ task: "Add a new task row to a change, naming the files it touches and the notes about it", expected: "openspec_write", allowed: ["openspec_work"] },
	{ task: "Open a new change for a piece of queued work", expected: "openspec_change", allowed: [] },
	{ task: "Ask what the next row to work is, with its blockers and its goal", expected: "openspec_work", allowed: ["openspec_read"] },
	{ task: "Replace one exact block of text in a source file the run has already read", expected: "edit", allowed: [] },
	{ task: "Look at the first 50 lines of a log file the run has not seen", expected: "read", allowed: ["bash"] },
	{ task: "Find every call to console.log across the TypeScript files of a unit", expected: "ast_grep_search", allowed: ["bash"] },
	{ task: "Take the source body of one named function without reading the whole file", expected: "read_symbol", allowed: ["read"] },
	{ task: "Check how much memory the machine has free and which services are running", expected: "bash", allowed: [] },
	{ task: "Ask the master whether to archive the finished change before going on", expected: "ask_user_question", allowed: [] },
	{ task: "Find what was decided in an earlier session about the translation model", expected: "vcc_recall", allowed: [] },
	{ task: "Look up what a flag of an outside program accepts, because the repository does not hold the answer", expected: "web_search", allowed: ["web_fetch"] },
	{ task: "Install this repository's extension into the agent home and report what differs", expected: "openspec_update", allowed: ["bash"] },
	{ task: "Restart this session's host so a new tool surface is read by the next process", expected: "restart_host", allowed: [] },
	{ task: "Read what the machine's services logged in the last minute", expected: "journal", allowed: ["bash"] },
	{ task: "Write a new small file the repository does not hold yet", expected: "write", allowed: [] },
	{ task: "Run the unit's whole test suite and report the failure count", expected: "bash", allowed: ["python"] },
	{ task: "Explain which configuration decides the language server used for one path", expected: "effective_config", allowed: [] },
	{ task: "Ask several independent shell questions in one call and filter the answers", expected: "bash", allowed: ["python"] },
];

function criteriaFor(tools, mode) {
	const out = {};
	for (const t of tools) out[t.name] = mode === "names" ? null : t.one_sentence;
	return out;
}

function keywordBaseline(taskText, tools) {
	const terms = taskText.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
	return tools
		.map((t) => ({ name: t.name, score: terms.reduce((s, w) => s + ((t.name + " " + t.one_sentence).toLowerCase().includes(w) ? 1 : 0), 0) }))
		.sort((a, b) => b.score - a.score);
}

async function ask(state, questions) {
	const t0 = Date.now();
	const res = await fetch(process.env.DECISION_ENDPOINT || "http://127.0.0.1:9933/v1/systemone", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ model: MODEL, state: { reader_request: state }, questions }),
	});
	const text = await res.text();
	const wall = (Date.now() - t0) / 1000;
	if (!res.ok) {
		const crit = questions.pick && questions.pick.criteria;
		throw new Error("the endpoint answered " + res.status + ": " + text.slice(0, 200) + " | sent " + Object.keys(crit || {}).length + " options, first value " + JSON.stringify(crit ? Object.values(crit)[0] : null).slice(0, 80));
	}
	return { wall, payload: JSON.parse(text) };
}

function orderedTools(seed) {
	const names = catalog.map((t) => t.name);
	if (!shuffle) return catalog.slice();
	// A deterministic shuffle, so a re-run measures the same order and a defect is reproducible.
	let s = seed;
	const out = names.slice();
	for (let i = out.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
	return out.map((n) => catalog.find((t) => t.name === n));
}

if (flag("report-text", false)) {
	const total = catalog.reduce((a, t) => a + t.listed_chars, 0);
	const ranked = catalog.slice().sort((a, b) => b.listed_chars - a.listed_chars);
	console.log("standing tool text this catalog carries: " + total + " characters over " + catalog.length + " tools");
	let run = 0;
	ranked.forEach((t, i) => { run += t.listed_chars; if (i < 8) console.log("  " + (i + 1) + ". " + t.name + " " + t.listed_chars + " chars, cumulative " + run + " = " + Math.round((run / total) * 100) + "% of the standing text"); });
}

// A task whose right tool is not among the options cannot be picked, so it is left out of the count and the
// count names how many tasks were in scope. This is what lets the same script price one family alone.
const namesIn = new Set(catalog.map((t) => t.name));
const scope = TASKS.filter((t) => namesIn.has(t.expected) || (t.allowed || []).some((n) => namesIn.has(n)));

const modes = variant === "both" ? ["sentences", "names"] : [variant];
for (const mode of modes) {
	const tools = orderedTools(mode === "names" ? 7 : 11);
	let correct = 0, in3 = 0, wall = [], tokens = [], lines = [];
	for (const t of scope) {
		const { wall: w, payload } = await ask(t.task, { pick: { type: "choice", instructions: "Which single tool answers this request?", criteria: criteriaFor(tools, mode) } });
		const a = payload.answers.pick;
		const ranked = Object.entries(a.probabilities || {}).sort((x, y) => y[1] - x[1]);
		const pick = ranked[0][0];
		const ok = pick === t.expected;
		const top3 = ranked.slice(0, 3).map((r) => r[0]);
		if (ok) correct++;
		if (top3.includes(t.expected) || top3.includes(t.allowed && t.allowed[0])) in3++;
		wall.push(w);
		tokens.push((payload.usage && payload.usage.input_tokens) || 0);
		lines.push("  " + (ok ? "pick " : "miss ") + pick.padEnd(22) + ranked[0][1].toFixed(2) + "  expected " + t.expected + (ok ? "" : "  top3 " + top3.join(",")) + "  " + w.toFixed(2) + "s  " + ((payload.usage && payload.usage.input_tokens) || 0) + " in-tokens");
		void a;
	}
	wall.sort((a, b) => a - b);
	const kwOk = scope.filter((t) => keywordBaseline(t.task, tools)[0].name === t.expected).length;
	console.log("variant " + mode + " over " + scope.length + " tasks in scope of " + TASKS.length + " and " + tools.length + " options" + (shuffle ? " (shuffled order)" : " (catalog order)"));
	console.log(lines.join("\n"));
	console.log("  first pick " + correct + "/" + scope.length + ", expected tool inside the top 3: " + in3 + "/" + scope.length);
	console.log("  wall time median " + wall[Math.floor(wall.length / 2)].toFixed(2) + "s, slowest " + wall[wall.length - 1].toFixed(2) + "s");
	console.log("  input tokens per question: " + tokens[0] + " (max " + Math.max(...tokens) + ")");
	console.log("  keyword matcher of pi's own example, same tasks: " + kwOk + "/" + scope.length);
}