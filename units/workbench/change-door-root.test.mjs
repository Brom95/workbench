// The door that opens and archives a change must reach the root its call names, the way every other door does:
// a registered store id, the name of a sub-project holding an openspec/, or a repository path.
//   bun test units/workbench/change-door-root.test.mjs
//
// Measured 2026-11-26: openspec_change resolves its root with locateRoot(deps, params.project) and never reads
// params.store, so { action: "archive", change, confirm, store: "pi-translator" } was answered
// "No OpenSpec root here" against the session's own directory, while the same call with a project path moved the
// change and synced its specs.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

const CLOSED = "- [x] 1.1 a closed row\n";
const NO_CAPABILITIES = "# the-stored-change\n\n## Capabilities\n\n### New Capabilities\n\nNone.\n\n### Modified Capabilities\n\nNone.\n";

function scratchChange(root, name) {
	mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), CLOSED);
	writeFileSync(join(root, "openspec", "changes", name, "proposal.md"), NO_CAPABILITIES);
	writeFileSync(join(root, "openspec", "changes", name, "README.md"), "# " + name + "\n\na stored change\n");
	return root;
}

function host(opts) {
	const o = opts || {};
	const dir = mkdtempSync(join(tmpdir(), "change-door-session-"));
	const stores = o.stores || [];
	const calls = { cli: [] };
	const deps = {
		binary: "openspec",
		runCli: async (argv, _timeoutMs, _signal, cwd) => {
			calls.cli.push({ argv: argv.slice(), cwd: cwd === undefined ? "" : String(cwd) });
			if (argv.join(" ").indexOf("store list --json") !== -1) {
				return { code: 0, stdout: JSON.stringify({ stores: stores, status: [] }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: JSON.stringify({ ok: true, change: { id: argv[1] } }), stderr: "", killed: false, failedToStart: null };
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
	return { deps: deps, tools: buildTools(deps), dir: dir, calls: calls };
}

function door(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the door is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("an archive asked through a store runs in that store's repository (1.1)", async () => {
	const stored = scratchChange(mkdtempSync(join(tmpdir(), "change-door-repo-")), "the-stored-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchChange(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_change").execute("c1", {
		action: "archive", change: "the-stored-change", confirm: "the-stored-change", store: "pi-workbench",
	}));

	assert.ok(answer.indexOf("No OpenSpec root") === -1, "the store names the root the archive works in: " + answer.slice(0, 400));
	const ran = h.calls.cli.filter((c) => c.argv[0] === "archive");
	assert.equal(ran.length, 1, "one archive command ran: " + JSON.stringify(h.calls.cli));
	assert.ok(ran[0].argv.join(" ").indexOf("--store pi-workbench") !== -1, "it carries the store the call named: " + ran[0].argv.join(" "));
	assert.equal(ran[0].cwd, stored, "it ran in the store's repository: " + ran[0].cwd);
});

test("a change opened through a store runs its command in that store's repository (1.1)", async () => {
	const stored = mkdtempSync(join(tmpdir(), "change-door-repo-"));
	mkdirSync(join(stored, "openspec", "changes"), { recursive: true });
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });

	const answer = textOf(await door(h, "openspec_change").execute("c2", {
		action: "new", change: "a-change-named-by-store", store: "pi-workbench", description: "opened through a store id",
	}));

	assert.ok(answer.indexOf("No OpenSpec root") === -1, "the store names the root the open works in: " + answer.slice(0, 400));
	const ran = h.calls.cli.filter((c) => c.argv.join(" ").indexOf("new") === 0);
	assert.equal(ran.length, 1, "one open command ran: " + JSON.stringify(h.calls.cli));
	assert.ok(ran[0].argv.join(" ").indexOf("--store pi-workbench") !== -1, "it carries the store: " + ran[0].argv.join(" "));
	assert.equal(ran[0].cwd, stored, "it ran in the store's repository: " + ran[0].cwd);
});

test("a store the machine does not register is refused with the ids it knows (1.2)", async () => {
	const stored = scratchChange(mkdtempSync(join(tmpdir(), "change-door-repo-")), "the-stored-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchChange(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_change").execute("c3", {
		action: "archive", change: "the-sessions-own-change", confirm: "the-sessions-own-change", store: "no-such-store",
	}));

	assert.match(answer, /no-such-store/, "the refusal names the store it could not resolve: " + answer.slice(0, 400));
	assert.match(answer, /pi-workbench/, "and names the ids the machine registers: " + answer.slice(0, 400));
	assert.equal(h.calls.cli.filter((c) => c.argv[0] === "archive").length, 0, "no archive ran in a directory the call did not name: " + JSON.stringify(h.calls.cli));
});
