// Rows 1.1-1.2 of no-analysis-is-offered-to-a-run-unasked: the reader's word of 2026-11-30 is that at a boundary
// the machine offers the agent nothing it was not asked for; an automatic appeal to him stands only as a question
// he is asked, never as work handed to a run. The archive is still a fact the machine records about itself.
//
// Run: bun test units/workbench/archive-offers-analysis.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeDeps, default as activate } from "./index.ts";

const CAP = "planning-tools";
const CHANGE = "a-change-whose-rows-are-closed";

// One change planted in a scratch root: a live spec, a proposal that promises the capability, a delta that holds it,
// and a checklist whose single row is closed - the shape an archive is allowed to move.
function plantChange(root, name) {
	mkdirSync(join(root, "openspec", "specs", CAP), { recursive: true });
	writeFileSync(join(root, "openspec", "specs", CAP, "spec.md"), "# " + CAP + " Specification\n\n## Purpose\n\nWhat this capability is for, in two sentences. It holds the requirements a run can rely on.\n\n### Requirement: A rule that stands\n\nThe rule, as it stands in the live spec.\n");
	const change = join(root, "openspec", "changes", name);
	mkdirSync(join(change, "specs", CAP), { recursive: true });
	writeFileSync(join(change, "proposal.md"), "# Proposal\n\n## Why\n\nA reason that stands on its own.\n\n## What Changes\n\n- One requirement is added to " + CAP + ".\n\n## Capabilities\n\n### Modified Capabilities\n\n- " + CAP + ": a requirement is added.\n\n## Impact\n\n- The tools.\n");
	writeFileSync(join(change, "tasks.md"), "# Tasks\n\n- [x] 1. The one row, closed.\n  Verify: it was measured, and the line says so.\n");
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: name, rows: [] }));
	writeFileSync(join(change, "specs", CAP, "spec.md"), "## MODIFIED Requirements\n\n### Requirement: A rule that stands\n\nThe rule, restated as a delta.\n");
	return change;
}

function fixture() {
	const root = mkdtempSync(join(tmpdir(), "archive-offers-analysis-"));
	plantChange(root, CHANGE);
	return root;
}

// The CLI the fixture answers with: a validation that passes and an archive that moves the change the way the real
// one moves it - by the name the command carries, into a date-prefixed directory - so the kernel sees an archive
// that happened rather than one asked for.
function recorder(root, runs) {
	let moved = 0;
	return (argv) => {
		runs.push(argv);
		if (argv[0] === "validate") {
			return Promise.resolve({ code: 0, stdout: JSON.stringify({ summary: { totals: { items: 1, passed: 1, failed: 0 } }, items: [{ valid: true }] }), stderr: "", killed: false });
		}
		if (argv[0] === "archive") {
			const name = String(argv[1] || CHANGE);
			moved += 1;
			const where = join(root, "openspec", "changes", "archive", "2026-11-3" + moved + "-" + name);
			mkdirSync(join(root, "openspec", "changes", "archive"), { recursive: true });
			renameSync(join(root, "openspec", "changes", name), where);
			return Promise.resolve({ code: 0, stdout: JSON.stringify({ archived: name, moved_to: where }), stderr: "", killed: false });
		}
		return Promise.resolve({ code: 0, stdout: "{}", stderr: "", killed: false });
	};
}

function session(root, logs) {
	const handlers = {};
	const tools = [];
	const pi = {
		registerTool: (tool) => { tools.push(tool); },
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const home = mkdtempSync(join(tmpdir(), "archive-offer-home-"));
	const runs = [];
	const deps = makeDeps({
		cwd: () => root,
		log: (line) => { logs.push(String(line)); },
		dataHome: () => home,
		agentHome: () => home,
		runCli: recorder(root, runs),
	});
	activate(pi, deps);
	return { logs, runs, tools, fire: async (name, event, ctx) => { const handed = []; for (const h of handlers[name] || []) { const out = await h(event || {}, ctx || {}); if (out && out.entries) handed.push(...out.entries); } return handed; } };
}

function changeTool(run) {
	const tool = run.tools.filter((t) => t.name === "openspec_change")[0];
	assert(tool !== undefined, "the extension registered no openspec_change tool: " + run.tools.map((t) => t.name).join(", "));
	return tool;
}

// Row 1.1: the archive itself is reported, and the answer says where the change moved - and nothing about an
// analysis, in its text or in its details.
test("the answer of an archive names the directory the change moved into and carries no analysis sentence (1.1)", async () => {
	const root = fixture();
	const logs = [];
	const run = session(root, logs);
	await run.fire("session_start", { reason: "startup" }, { cwd: root });
	const tool = changeTool(run);
	const answer = await tool.execute("call-1", { action: "archive", change: CHANGE, confirm: CHANGE });
	const said = String((answer && answer.content && answer.content[0] && answer.content[0].text) || "");
	assert(/archiv/i.test(said) && !/refus/i.test(said), "the fixture archive never happened: " + said.slice(0, 300));
	assert(/archive\/2026-11-3/.test(said), "the answer does not name the directory the change moved into: " + said.slice(0, 400));
	assert(!/analysis offer|the analysis|an analysis/i.test(said), "the archive answer still speaks about an analysis: " + said.slice(0, 500));
	const details = (answer && answer.details) || {};
	assert(details.analysisOffered === undefined, "the archive answer still marks that an analysis was offered: " + JSON.stringify(details).slice(0, 300));
});

// Row 1.1: the settle boundary of a run that archived a change hands the session nothing at all.
test("a settle boundary after an archive hands the session no analysis offer (1.1)", async () => {
	const root = fixture();
	const logs = [];
	const run = session(root, logs);
	await run.fire("session_start", { reason: "startup" }, { cwd: root });
	const tool = changeTool(run);
	await tool.execute("call-2", { action: "archive", change: CHANGE, confirm: CHANGE });
	const handed = await run.fire("agent_before_settle", {}, { cwd: root });
	const kinds = handed.map((entry) => (entry && entry.customType) || "");
	assert.equal(kinds.filter((kind) => kind === "workbench-analysis-offer").length, 0, "the archive handed an analysis offer where none is owed: " + JSON.stringify(kinds).slice(0, 300));
	assert.equal(handed.filter((entry) => /analysis/i.test(String((entry && entry.content) || ""))).length, 0, "a settling session was handed text about an analysis: " + JSON.stringify(handed.map((entry) => String((entry && entry.content) || "").slice(0, 80))).slice(0, 400));
});

// Row 1.1: the fact that a run archived a change stays readable in the machine's own log, which is where a reading
// looks for it; nothing about it reaches the session.
test("the archive of a run is nameable in the machine's own log without reaching the session (1.1)", async () => {
	const root = fixture();
	const logs = [];
	const run = session(root, logs);
	await run.fire("session_start", { reason: "startup" }, { cwd: root });
	const tool = changeTool(run);
	await tool.execute("call-3", { action: "archive", change: CHANGE, confirm: CHANGE });
	await run.fire("agent_before_settle", {}, { cwd: root });
	const lines = logs.filter((line) => line.indexOf(CHANGE) !== -1 && /archiv/i.test(line));
	assert(lines.length > 0, "the machine's log holds no line naming this run's archive: " + logs.slice(0, 8).join(" | "));
	const offered = logs.filter((line) => /analysis offer/i.test(line));
	assert.equal(offered.length, 0, "the log still reports an analysis offer as handed: " + offered.join(" | ").slice(0, 300));
});

// Row 1.2: the method of an analysis is a shipped file, unchanged by this change; only the automatic hand-over went.
test("the shipped analysis skill states its aim in its first lines (1.2)", () => {
	const here = dirname(fileURLToPath(import.meta.url));
	const skill = join(here, "..", "..", "skills", "session-harness-analysis", "SKILL.md");
	const text = readFileSync(skill, "utf8");
	// Row 2.10 of the-machine-rules-stand-as-a-catalogue: the outcome shapes and the shape of the answer
	// moved into the child skill the split named; the aim and the record stay in the entry.
	const outcomes = readFileSync(join(here, "..", "..", "skills", "session-harness-outcomes", "SKILL.md"), "utf8");
	const head = text.split("\n").slice(0, 14).join("\n");
	assert(/session-harness-analysis/.test(text.slice(0, 200)), "the skill file does not carry its own name: " + text.slice(0, 120));
	assert(/faster/i.test(head) && /fail less/i.test(head), "the skill does not state its aim of a harness that works faster and fails less in its first lines: " + head.slice(0, 300));
	assert(/session's own record|its own record/i.test(text), "the skill does not name the session's own record as what the analysis reads: " + text.slice(0, 300));
	assert(/rule|extension/.test(outcomes), "the outcomes skill does not name the shapes an outcome takes: " + outcomes.slice(0, 300));
	assert(/stops happening/i.test(outcomes), "the outcomes skill does not state that a finding is reported by what stops happening once it is worked: " + outcomes.slice(-400));
	assert(/left alone|deliberately not proposed/i.test(outcomes), "the outcomes skill does not say that a mechanism considered and not changed is reported as such: " + outcomes.slice(-400));
});

// Row 1.2: no other change of this repository is left asserting that a boundary hands an analysis to a run.
test("no test of this repository asserts that an analysis offer reaches a run (1.2)", () => {
	const here = dirname(fileURLToPath(import.meta.url));
	const files = readdirSync(here).filter((name) => name.endsWith(".test.mjs"));
	const claiming = files.filter((name) => {
		const text = readFileSync(join(here, name), "utf8");
		return /workbench-analysis-offer/.test(text) && !/no analysis offer|none is owed|no offer/i.test(text);
	});
	assert.deepEqual(claiming, [], "test files still assert that an analysis offer reaches a run: " + claiming.join(", "));
});
