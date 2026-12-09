// Rows 2.1-2.2 of the-goal-starts-only-after-confirmation-of-the-change. The reader's word of 2026-12-09:
// «Цель стартует только после подтверждения изменения» - the goal starts only after his confirmation, so the
// archive and the settle boundary are held until that word lands. An archive asked of a change whose record
// holds no approval of its explore stage is refused and nothing is moved; the settle boundary, meeting such a
// change, ends the pushing, arms no goal, hands no row, and names the change and the missing confirmation.
//
// Against the 2026-12-09 tree both cases are red: units/workbench/index.ts (openspec_change archive and
// boundaryContinue) move the archive and arm the goal on a record holding no approval, so neither is held.
//
// Run: bun test --timeout 30000 units/workbench/archive-and-boundary-hold-until-confirmation.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boundaryContinue, buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CH = "the-change-held-until-his-word";
const TASKS = "# Tasks" + NL + NL + "## 1. A group" + NL + NL + "- [ ] 1.1 A row that wants closing" + NL + "  Verify: a planted test ran and said what it printed." + NL;

// The host shape units/workbench/change-opens-only-with-his-word.test.mjs carries: a scratch root and a CLI that
// answers ok, so the only thing the archive case measures is the gate the tool itself holds.
function host() {
	const dir = mkdtempSync(join(tmpdir(), "archive-hold-"));
	mkdirSync(join(dir, "openspec", "changes"), { recursive: true });
	const cliCalls = [];
	const deps = {
		binary: "openspec",
		runCli: async (argv) => { cliCalls.push(argv.slice()); return { code: 0, stdout: JSON.stringify({ ok: true, change: { id: argv[2] } }), stderr: "", killed: false, failedToStart: null }; },
		runProgram: async () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		cwd: () => dir,
		log: () => {},
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, t) => writeFileSync(p, t),
		existsDir: (p) => { try { return statSync(p).isDirectory(); } catch { return false; } },
		listDir: (p) => { try { return readdirSync(p); } catch { return []; } },
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		installedVersion: () => "1.16.1",
		binaryDate: () => "2026-12-09",
		fetchUpstream: async () => ({ tag: "v1.16.1", date: "2026-11-07" }),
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
		sessionId: () => "test-session",
		surfaceRecords: () => [],
		sessionToolInventory: () => null,
	};
	return { deps, tools: buildTools(deps), dir, cliCalls };
}

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

// The boundary fixture units/workbench/the-machine-arms-the-goal-of-the-row-it-hands.test.mjs carries.
function project(name, work) {
	const root = mkdtempSync(join(tmpdir(), "archive-boundary-hold-"));
	const dir = join(root, "openspec", "changes", name);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), TASKS);
	if (work !== null) writeFileSync(join(dir, "work.json"), JSON.stringify(work, null, 2) + NL);
	return root;
}

test("an archive asked of a change whose record holds no approval is refused and nothing is moved (2.1)", async () => {
	const h = host();
	try {
		const changeDir = join(h.dir, "openspec", "changes", CH);
		mkdirSync(changeDir, { recursive: true });
		writeFileSync(join(changeDir, "tasks.md"), TASKS);
		writeFileSync(join(changeDir, "work.json"), JSON.stringify({ tasks: {} }) + NL);
		const res = await tool(h, "openspec").execute("a1", { action: "archive", change: CH, confirm: CH });
		const body = textOf(res);
		assert.equal(res.details.refused, true, "the archive moved a change holding no approval: " + body.slice(0, 300));
		assert.match(body, /explore/, "the refusal names the stage whose word is missing: " + body.slice(0, 300));
		assert.match(body, /whose/, "the refusal names the call that carries his word: " + body.slice(0, 300));
		assert.ok(existsSync(changeDir), "the refused archive moved the change directory");
		assert.equal(h.cliCalls.length, 0, "the refused archive ran the CLI: " + JSON.stringify(h.cliCalls));
	} finally {
		rmSync(h.dir, { recursive: true, force: true });
	}
});

test("the settle boundary meets a change whose record holds no approval and ends the pushing, naming the missing confirmation (2.1)", async () => {
	const root = project(CH, { tasks: {} });
	try {
		const deps = makeDeps({ cwd: () => root, log: () => undefined });
		const got = await boundaryContinue(deps, makeWorkState())({ project: root, aborted: false, messages: [], change: CH });
		assert.equal(got.kind, "end", "the boundary pushed a change holding no approval: " + got.kind + " - " + got.say);
		assert.match(String(got.say), new RegExp(CH), "the end names the change it stopped on: " + got.say);
		assert.match(String(got.say), /explore|approval/, "the end names the missing confirmation: " + got.say);
		assert.equal(got.entry, null, "the ended boundary handed no row: " + JSON.stringify(got.entry));
		const record = JSON.parse(readFileSync(join(root, "openspec", "changes", CH, "work.json"), "utf8"));
		assert.ok(!record.goal, "the ended boundary armed a goal: " + JSON.stringify(record));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});