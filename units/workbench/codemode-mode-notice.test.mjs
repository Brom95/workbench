// Rows 3.1 and 3.3 of the-rules-name-the-way-to-a-tool-not-the-tools. A session whose harness runs every tool call
// through a script is told so, by a message handed at the start of its first run, and the model-side finding call is
// taken out of the tools that session is declared - the tools it would load are callable from the script already.
//
// The fixture is this machine as the bridge runs it: pi answers getSettings with codemode.mode "only", declares
// codemode and tool_search, and reports every tool this extension registers as registered-but-not-declared. The three
// readings the notice owes are the two pi calls the surface-counts tool already uses - getAllTools and getActiveTools -
// so the fixture hands those two and nothing else about the surface.
//
// Measured 2026-11-18 in one session of this bridge, which is why the fixture is shaped this way: one call to the
// model-side finding call declared all eleven tools, and the surface counts of that process then answered "declared to
// this session 11" and "hidden 0" - 37432 characters of tool text back in every later request. In the same session a
// script reached a tool that had never been declared to the model and it answered, and ALL_TOOLS in that script listed
// 27 script-callable tools.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
// The path pi reports as the source of a tool this extension registers, and the path the counts reading filters on.
const SRC = join(HERE, "index.ts");
const TOOLS = [
	"agent_files", "openspec_change", "openspec_installed", "openspec_update", "openspec_project",
	"openspec_read", "openspec_close", "openspec_work", "openspec_write", "restart_host", "journal",
];

function hostFixture(mode) {
	const handlers = {};
	const seen = { declared: [], setActiveTools: 0 };
	let declared = ["codemode", "tool_search"];
	const registered = TOOLS.map((name) => ({ name, exposure: "deferred", sourceInfo: { path: SRC } })).concat([
		{ name: "codemode", exposure: "model-only", sourceInfo: { path: "builtin:codemode" } },
		{ name: "tool_search", exposure: "direct", sourceInfo: { path: "builtin:tool-search" } },
	]);
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => {
			handlers[name] = handlers[name] || [];
			handlers[name].push(handler);
		},
		getSettings: () => (mode === null ? undefined : { codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => declared,
		setActiveTools: (names) => {
			seen.setActiveTools += 1;
			seen.declared.push(names.slice());
			declared = names.slice();
		},
	};
	return {
		pi, handlers, seen, outside: mkdtempSync(join(tmpdir(), "no-openspec-root-")),
		// A session resumed under its own transcript restores the tool loadout that transcript records, so a second
		// run of one process starts with the finding call back in the declared set.
		restoreFindingCall: () => { declared = ["codemode", "tool_search"]; },
	};
}

// Every before_agent_start handler, in the order pi runs them, for 'runs' runs of one process. Each run stands for one
// prompt from the reader in a project holding no OpenSpec root, so the work briefing answers quietly and any message
// about a mode that arrives is the thing under test.
async function startRuns(f, runs) {
	const handed = [];
	for (let i = 1; i <= runs; i += 1) {
		for (const handler of f.handlers.before_agent_start || []) {
			const out = await handler({ messageType: "user", prompt: `run ${i}` }, { cwd: f.outside });
			if (out && out.message) handed.push(out.message);
		}
	}
	return handed;
}

function modeMessages(handed) {
	return handed.filter((m) => String(m.customType || "").indexOf("mode") >= 0);
}

test("a codemode-only run is handed its mode, the ready-made tools it is not shown, and this process's counts", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	const notice = modeMessages(handed)[0];
	assert(notice, `no mode message was handed at the start of a codemode-only run; the run was handed: ${JSON.stringify(handed.map((m) => m.customType))}`);
	const body = String(notice.content);
	assert(body.includes("codemode-only"), `the message does not name the mode it reports: ${body}`);
	for (const tool of TOOLS) {
		assert(body.includes(tool), `the message leaves out a ready-made tool the model is not shown (${tool}): ${body}`);
	}
	for (const reach of ["ALL_TOOLS", "searchTools", "bash"]) {
		assert(body.includes(reach), `the message never names ${reach} as the way to the rest: ${body}`);
	}
	for (const count of ["registered 11", "declared to the model 0", "hidden 11"]) {
		assert(body.includes(count), `the message does not state the surface as this process reports it (${count}): ${body}`);
	}
	assert(f.seen.setActiveTools >= 1, "the harness was never asked to change the declared set, so the model-side finding call stayed where it was");
	assert(!f.seen.declared[0].includes("tool_search"), `the declared set handed to the harness still carries tool_search: ${JSON.stringify(f.seen.declared[0])}`);
});

test("one process hands the mode message once, and withdraws the finding call on every run", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const first = await startRuns(f, 1);
	assert.strictEqual(modeMessages(first).length, 1, "the first run of the process was handed no mode message");
	// A resumed session starts where its transcript says it left off, finding call declared and all, so a second run
	// takes it out again rather than trusting that an earlier run of the same process already did.
	f.restoreFindingCall();
	const second = await startRuns(f, 1);
	assert.strictEqual(modeMessages(second).length, 0, "a second run of one process was handed the mode message again: once per process is what the session reads, and the transcript keeps it");
	assert.strictEqual(f.seen.setActiveTools, 2, `the second run did not withdraw the finding call again: ${JSON.stringify(f.seen.declared)}`);
});

// Row 4.2 of a-run-reaches-a-tool-by-its-own-words: the message is where the choice is stated, so the choice
// has to carry the number that decided it (measure/tool-discovery-probe.mjs, 2026-11-26: the hidden tool was
// reached in one call in both arms, and the finding call was used 0 times).
test("the message names the probe that priced the withdrawn finding call and the count behind the choice (4.2)", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	const body = String(modeMessages(handed)[0].content);
	const sentence = body.split("\n").find((line) => /finding call/.test(line)) || "";
	assert(/tool-discovery-probe/.test(sentence), `the finding-call sentence names no probe behind the choice: ${JSON.stringify(sentence)}`);
	assert(/0 times|0 calls/.test(sentence), `the finding-call sentence names no count: ${JSON.stringify(sentence)}`);
	assert(/1 call/.test(sentence), `the finding-call sentence does not say what one call costs on either route: ${JSON.stringify(sentence)}`);
});

// Row 4.1 of a-run-reaches-a-tool-by-its-own-words: the probe that answers whether the model-side finding call
// would reach a hidden tool faster than the catalog does has to run one session with the call still declared.
// The switch is that probe's instrument, and it is said in the journal rather than left as a silent hole.
test("the measurement switch keeps the finding call declared and names the switch that kept it (4.1)", async () => {
	const logs = [];
	process.env.WORKBENCH_KEEP_FINDING_CALL = "1";
	let f;
	try {
		f = hostFixture("only");
		// The call has to be declared for the switch to have anything to keep - the same state a resumed session
		// starts in, which is when the withdrawal runs at all.
		f.restoreFindingCall();
		activate(f.pi, makeDeps({ log: (m) => logs.push(String(m)) }));
		await startRuns(f, 1);
	} finally {
		delete process.env.WORKBENCH_KEEP_FINDING_CALL;
	}
	// Nothing has to be taken out, so nothing is handed back: no call may drop it either.
	assert(f.seen.declared.every((list) => list.includes("tool_search")), `a declared set handed to the harness dropped tool_search although the switch asked for it to stand: ${JSON.stringify(f.seen.declared)}`);
	assert(logs.some((l) => /kept declared/.test(l) && /WORKBENCH_KEEP_FINDING_CALL/.test(l)), `no journal line names the switch that kept the call declared; lines: ${logs.join(" | ")}`);
});

// Rows 1.1 and 2.1 of the-notice-says-what-it-did-to-the-declared-set: the sentence about the finding call has to
// say which of its states was measured, and the tools it names have to be the ones the session actually runs with
// after any change - a claim of withdrawal beside a declared set that still carries the call is a message a reader
// cannot trust.
test("a session whose declared set never held the finding call is not told the harness refused (1.1)", async () => {
	const f = hostFixture("only");
	f.pi.setActiveTools(["codemode"]);
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	const body = String(modeMessages(handed)[0].content);
	const line = body.split("\n").find((l) => /finding call/.test(l)) || "";
	assert(!/answers no call to change the declared set/.test(line), `the message claims a refusal the fixture never built - nothing was declared, so nothing was refused: ${JSON.stringify(line)}`);
	assert(/not declared to this session/.test(line), `the message does not say the call was never declared: ${JSON.stringify(line)}`);
	assert(/do not name tool_search/.test(line), `the message never says what the declared set holds after the attempt: ${JSON.stringify(line)}`);
});

test("a refused change to the declared set is said as a refusal, with the call named in the counts (2.1)", async () => {
	const f = hostFixture("only");
	delete f.pi.setActiveTools;
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	const body = String(modeMessages(handed)[0].content);
	const line = body.split("\n").find((l) => /finding call/.test(l)) || "";
	assert(/answers no call to change the declared set/.test(line), `the harness answered no call and the message does not say so: ${JSON.stringify(line)}`);
	assert(/still name tool_search/.test(line), `the message claims a change while its own declared tools still carry the call: ${JSON.stringify(line)}`);
	assert(!/was withdrawn from/.test(line), `the message claims a withdrawal the declared set contradicts: ${JSON.stringify(line)}`);
});

test("a successful withdrawal names a declared set without the call (2.1)", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	const body = String(modeMessages(handed)[0].content);
	const line = body.split("\n").find((l) => /finding call tool_search was withdrawn/.test(l)) || "";
	assert(line, `the withdrawal succeeded and the message does not claim it: ${JSON.stringify(body.slice(0, 200))}`);
	assert(/do not name tool_search/.test(line), `the message claims the withdrawal without saying the declared set no longer names the call: ${JSON.stringify(line)}`);
});

test("a session of another mode is handed no mode message and keeps the finding call declared", async () => {
	const f = hostFixture("on");
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	assert.strictEqual(modeMessages(handed).length, 0, `a codemode.mode on session was handed a mode message: ${JSON.stringify(modeMessages(handed).map((m) => String(m.content).slice(0, 120)))}`);
	assert.strictEqual(f.seen.setActiveTools, 0, `the declared set of a session in another mode was changed: ${JSON.stringify(f.seen.declared)}`);
});

test("a harness that names no mode is told nothing about one", async () => {
	const f = hostFixture(null);
	activate(f.pi, makeDeps({ log: () => {} }));
	const handed = await startRuns(f, 1);
	assert.strictEqual(modeMessages(handed).length, 0, "a host answering no getSettings was handed a mode message it cannot be checked against");
	assert.strictEqual(f.seen.setActiveTools, 0, `the declared set was changed on a host whose mode is unknown: ${JSON.stringify(f.seen.declared)}`);
});

// Row 2.4 of the-session-analysis-names-what-keeps-repeating: the finding helpers belong to the script, and reaching
// for them as tool-object calls costs a call. Measured 2026-11-27 over five session records from 2026-11-26 and
// 2026-11-27 (python3 measure/wrapper-call-scan.py <session.jsonl> --top 12 --show-failures): 8 calls died on
// tools.describeTool, tools.searchTools or tools.session_tool_use being reached as a tool.
test("the message says the finding helpers are the script's own functions, not tool-object calls", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const body = String(modeMessages(await startRuns(f, 1))[0].content);
	const line = body.split("\n").find((l) => l.indexOf("searchTools") >= 0) || "";
	assert(line.indexOf("tools.searchTools") >= 0, "the message never names the shape it warns against: " + JSON.stringify(line.slice(0, 240)));
});

