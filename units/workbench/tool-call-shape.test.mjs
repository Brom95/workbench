// Rows 1.1-1.3 of the-workbench-tools-take-the-shape-they-name: where a planning-tool call is unambiguous the
// tool takes it - a store named under the name the tool's own answer prints, an artifact write whose kind and
// content can only mean one action - and where it refuses, the refusal carries the shape it wanted and what the
// store holds.
//   bun test units/workbench/tool-call-shape.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

const TASKS = "# Tasks\n\n## 1. A group\n\n- [ ] 1.1 A row that is open\n  Verify: a test names what fails when it does not hold\n";
const DELTA = "## ADDED Requirements\n\n### Requirement: A shape is taken\n\nThe tool SHALL take an unambiguous call.\n\n#### Scenario: a call is taken\n- **WHEN** the call can mean one thing\n- **THEN** it runs\n";

// Row 1.1 of the-goal-follows-his-approval-and-the-archive: these cases are about the shape of a call, not about
// the approval a change stands on, so the scratch change carries his word for both stages. The gate's own cases
// are in goal-arms-on-approved-propose.test.mjs.
const APPROVED_STAGES = {
	explore: { state: "approved", at: "2026-11-17", set_at: "2026-11-17T09:00:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" },
	propose: { state: "approved", at: "2026-11-17", set_at: "2026-11-17T09:05:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" },
};

function scratchRepo(root, changeName, options) {
	const o = options || {};
	if (o.change) mkdirSync(join(root, "openspec", "changes", changeName), { recursive: true });
	if (o.change) writeFileSync(join(root, "openspec", "changes", changeName, "tasks.md"), o.rows === false ? "# Tasks\n" : TASKS);
	if (o.change && o.approved !== false) writeFileSync(join(root, "openspec", "changes", changeName, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	for (const cap of (o.capabilities || [])) {
		mkdirSync(join(root, "openspec", "specs", cap), { recursive: true });
		writeFileSync(join(root, "openspec", "specs", cap, "spec.md"), "# " + cap + "\n\n### Requirement: An existing requirement\n\nIt holds.\n");
	}
	return root;
}

function host(options) {
	const o = options || {};
	const dir = mkdtempSync(join(tmpdir(), "shape-session-"));
	const stores = o.stores || [];
	const deps = {
		binary: "openspec",
		runCli: async (argv) => {
			if (String(argv.join(" ")).indexOf("store list --json") !== -1) {
				return { code: 0, stdout: JSON.stringify({ stores: stores, status: [] }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: '{"ok":true}', stderr: "", killed: false, failedToStart: null };
		},
		runProgram: async () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		cwd: () => dir,
		log: () => {},
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, t) => writeFileSync(p, t),
		existsDir: (p) => { try { return statSync(p).isDirectory(); } catch { return false; } },
		listDir: (p) => { try { return readdirSync(p); } catch { return []; } },
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		installedVersion: () => "2.2.0",
		binaryDate: () => "2026-11-26",
		fetchUpstream: async () => ({ tag: "v2.2.0", date: "2026-11-24" }),
		stateFile: join(dir, "state.json"),
		restartMarkerFile: () => join(dir, "self-restart", "marker.json"),
		selfRestartWindowMs: 600000,
		readJson: () => null,
		writeJson: () => {},
		ttlMs: 60000,
		now: () => 1000,
		binPath: () => join(dir, "openspec-bin"),
		runInstall: () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		callTimeoutMs: 5000,
		maxAnswerChars: 24000,
		sessionId: () => "shape-session",
		surfaceRecords: () => [],
		sessionToolInventory: () => null,
	};
	return { deps: deps, tools: buildTools(deps), dir: dir };
}

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("a store named under the other name the tool itself prints is taken (1.1)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "shape-repo-")), "the-stored-change", { change: true });
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change", { change: true });
	const answer = textOf(await tool(h, "openspec_read").execute("shape-1", { action: "changes", root: "pi-workbench" }));
	assert.ok(answer.indexOf("the-stored-change") !== -1, "the store named in root was not read: " + answer.slice(0, 400));
	assert.ok(answer.indexOf("the-sessions-own-change") === -1, "the session directory was read instead of the store named in root: " + answer.slice(0, 400));
	assert.ok(answer.indexOf("pi-workbench") !== -1, "the answer does not say which store it went to: " + answer.slice(0, 400));
});

test("a name the machine does not register is refused with the names it knows (1.1)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "shape-repo-")), "the-stored-change", { change: true });
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	const answer = textOf(await tool(h, "openspec_read").execute("shape-2", { action: "changes", root: "not-a-store" }));
	assert.ok(/refused|no store named/.test(answer), "an unregistered name was not refused: " + answer.slice(0, 400));
	assert.ok(answer.indexOf("pi-workbench") !== -1, "the refusal does not name the store it knows: " + answer.slice(0, 400));
});

test("an artifact write carrying its kind and content is taken without a named action (1.2)", async () => {
	const h = host();
	scratchRepo(h.dir, "the-shaped-change", { change: true });
	const answer = textOf(await tool(h, "openspec_write").execute("shape-3", {
		change: "the-shaped-change", kind: "proposal", content: "## Why\n\nThe call was unambiguous.\n\n## What Changes\n\nIt is taken.\n",
	}));
	assert.ok(/proposal\.md/.test(answer) && !/refus/i.test(answer), "the artifact write without an action was not taken: " + answer.slice(0, 400));
	const written = readFileSync(join(h.dir, "openspec", "changes", "the-shaped-change", "proposal.md"), "utf8");
	assert.ok(written.indexOf("unambiguous") !== -1, "the file the call carried was not written: " + written.slice(0, 200));
});

test("a call that could mean two actions is refused, naming both (1.2)", async () => {
	const h = host();
	scratchRepo(h.dir, "the-ambiguous-change", { change: true });
	const refused = await tool(h, "openspec_write").execute("shape-4", {
		change: "the-ambiguous-change", kind: "tasks", content: TASKS, title: "A row", verify: "a test names what fails",
	});
	const answer = textOf(refused);
	assert.ok(refused.refused === true || /refus|no action/i.test(answer), "a call that could mean two actions was run anyway: " + answer.slice(0, 400));
	assert.ok(answer.indexOf("artifact") !== -1 && answer.indexOf("row") !== -1, "the refusal does not name both actions it could have meant: " + answer.slice(0, 400));
});

test("a specs delta with no capability is refused with the capabilities the store holds (1.3)", async () => {
	const h = host();
	scratchRepo(h.dir, "the-delta-change", { change: true, capabilities: ["machine-script-execution", "run-behaviour-measure"] });
	const answer = textOf(await tool(h, "openspec_write").execute("shape-5", {
		action: "artifact", change: "the-delta-change", kind: "specs", content: DELTA,
	}));
	assert.ok(/refus|missing/.test(answer), "the missing capability was not refused: " + answer.slice(0, 400));
	assert.ok(answer.indexOf("machine-script-execution") !== -1 && answer.indexOf("run-behaviour-measure") !== -1, "the refusal does not name the capabilities this store holds: " + answer.slice(0, 500));
});

test("a note asked of a change that holds no rows is told it holds none (1.3)", async () => {
	const h = host();
	scratchRepo(h.dir, "the-empty-change", { change: true, rows: false });
	const answer = textOf(await tool(h, "openspec_work").execute("shape-6", { action: "note", change: "the-empty-change", row: "1.1", notes: ["a sentence about the row"] }));
	assert.ok(/no rows/.test(answer), "the answer does not say the change holds no rows: " + answer.slice(0, 400));
});
