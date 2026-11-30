// Row 1.1 and 1.2 of the-doors-write-whole-refuse-unknown-ground-and-stop-in-time: a store argument that names a
// directory is refused before the door reads or writes anything, and an answer about a change that stands in no
// store names the stores it looked into instead of counting rows. Written red first at HEAD 7d919af.
//
// Run: bun test units/workbench/store-path-refused.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps } from "./index.ts";

const TASKS = "# Tasks\n\n## 1. A group\n\n\n- [x] 1.1 A row already closed\n  Verify: The check names what fails when the requirement does not hold.\n";

function scratchRepo(root, changeName) {
	mkdirSync(join(root, "openspec", "changes", changeName), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", changeName, "tasks.md"), TASKS);
	return root;
}

function host(stores) {
	const dir = mkdtempSync(join(tmpdir(), "store-path-"));
	const calls = [];
	const deps = {
		binary: "openspec",
		runCli: async (argv) => {
			calls.push(argv.slice());
			if (argv.join(" ").indexOf("store list --json") !== -1) return { code: 0, stdout: JSON.stringify({ stores: stores, status: [] }), stderr: "", killed: false, failedToStart: null };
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
		installedVersion: () => "1.16.1",
		binaryDate: () => "2026-11-26",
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
	return { deps: makeDeps(deps), tools: buildTools(deps), dir: dir, calls: calls };
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name);
	return found;
}

test("a store named by a directory path is refused before the door touches anything (1.1)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-path-repo-")), "the-registered-stores-change");
	const h = host([{ id: "pi-workbench", root: stored }]);
	const before = readdirSync(join(stored, "openspec", "changes")).length;

	const answer = textOf(await tool(h, "openspec_change").execute("p1", { action: "new", change: "a-change-named-through-a-path", store: stored }));

	assert.match(answer, /no store named/, "a path in the store argument is refused: " + answer.slice(0, 400));
	assert.match(answer, /pi-workbench/, "the refusal names the stores the machine registers: " + answer.slice(0, 400));
	assert.match(answer, /nothing was read or written|nothing ran/i, "the refusal says nothing was touched: " + answer.slice(0, 400));
	assert.equal(readdirSync(join(stored, "openspec", "changes")).length, before, "no change directory was created in the store: " + answer.slice(0, 300));
});

test("a change that stands in no store is answered by the stores looked into, not by counts (1.2)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-path-repo-")), "the-registered-stores-change");
	const h = host([{ id: "pi-workbench", root: stored }]);

	const answer = textOf(await tool(h, "openspec_read").execute("p2", { action: "rows", args: { change: "a-change-that-stands-nowhere", store: "pi-workbench" } }));

	assert.ok(/pi-workbench/.test(answer), "the answer names the store it looked into: " + answer.slice(0, 400));
	assert.ok(!/\d+ rows complete|\d+ rows? remaining/i.test(answer), "no row counts are printed for a change that is not there: " + answer.slice(0, 400));

	const standing = textOf(await tool(h, "openspec_read").execute("p3", { action: "rows", args: { change: "the-registered-stores-change", store: "pi-workbench" } }));
	assert.ok(standing.includes(stored), "the answer about a change that does stand names the store whose files it read: " + standing.slice(0, 400));
});
