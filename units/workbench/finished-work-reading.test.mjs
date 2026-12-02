// Finished work is readable through the read tool. A change that lives in openspec/changes/archive/ is answered
// from the files that moved there, because the command-line program answers active changes only: measured
// 2026-11-27, the row question asked of an archived change answered "change_error ... not found" and the same
// reading was redone with ls and grep over the archive directory.
//   bun test units/workbench/finished-work-reading.test.mjs
//
// The archived checklist used here is copied row for row - label and Verify line, Measured evidence notes left
// out - into fixtures/archived-architecture-fold-tasks.md from the pibot root's finished work,
// pibot/openspec/changes/archive/2026-11-27-the-architecture-document-folds-into-the-specs/tasks.md, 11 rows all
// closed. A fixture counts rows, not evidence.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools } from "./index.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const FINISHED_NAME = "2026-11-27-the-architecture-document-folds-into-the-specs";
const FINISHED_BARE = "the-architecture-document-folds-into-the-specs";
const FINISHED_TASKS = readFileSync(join(HERE, "fixtures", "archived-architecture-fold-tasks.md"), "utf8");
const OPEN_TASKS = "# Tasks\n\n## 1. Work\n\n- [x] 1.1 A closed row\n  Verify: a test.\n\n- [ ] 1.2 A row left open\n  Verify: a test.\n\n- [ ] 1.3 Another row left open\n  Verify: a test.\n";

// The seam is the CLI and the disk: the store registry is the CLI's own answer and is faked here, every OpenSpec
// reading runs against real scratch files, and the CLI calls are counted so a refusal can be proved to have run
// nothing.
function scratchRoot() {
	const root = mkdtempSync(join(tmpdir(), "finished-work-"));
	const changes = join(root, "openspec", "changes");
	const archive = join(changes, "archive");
	const put = (dir, name, body) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, name), body); };
	put(join(archive, FINISHED_NAME), "tasks.md", FINISHED_TASKS);
	put(join(archive, "2026-11-26-a-change-left-open"), "tasks.md", OPEN_TASKS);
	put(join(archive, "2026-11-25-a-move-with-no-checklist"), "proposal.md", "# Proposal\n\n## Why\n\nMoved without a checklist.\n");
	put(join(changes, "the-active-change"), "proposal.md", "# Proposal\n\n## Why\n\nWork this project is doing now.\n");
	put(join(changes, "the-active-change"), "tasks.md", "# Tasks\n\n## 1. Work\n\n- [ ] 1.1 An open row\n  Verify: a test.\n");
	return root;
}

function host(extraDirs, opts) {
	const o = opts || {};
	const root = scratchRoot();
	for (const name of extraDirs || []) mkdirSync(join(root, "openspec", "changes", "archive", name), { recursive: true });
	const calls = { cli: [] };
	const deps = {
		binary: "openspec",
		runCli: async (argv) => {
			calls.cli.push(argv.slice());
			if (argv.join(" ").indexOf("store list --json") !== -1) return { code: 0, stdout: JSON.stringify({ stores: [], status: [] }), stderr: "", killed: false, failedToStart: null };
			return { code: 0, stdout: JSON.stringify({ ok: true, artifacts: [], changes: [], items: [], status: [] }), stderr: "", killed: false, failedToStart: null };
		},
		runProgram: async () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		cwd: () => root,
		log: () => {},
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, t) => writeFileSync(p, t),
		existsDir: (p) => { try { return statSync(p).isDirectory(); } catch { return false; } },
		listDir: (p) => { try { return readdirSync(p); } catch { return []; } },
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		installedVersion: () => "1.16.1",
		binaryDate: () => "2026-11-26",
		fetchUpstream: async () => ({ tag: "v1.16.1", date: "2026-11-07" }),
		stateFile: join(root, "state.json"),
		restartMarkerFile: () => join(root, "self-restart", "marker.json"),
		selfRestartWindowMs: 600000,
		readJson: () => null,
		writeJson: () => {},
		ttlMs: 60000,
		now: () => 1000,
		binPath: () => join(root, "openspec-bin"),
		runInstall: () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		callTimeoutMs: 5000,
		maxAnswerChars: o.maxAnswerChars || 24000,
		sessionId: () => "test-session",
		surfaceRecords: () => [],
		sessionToolInventory: () => null,
	};
	return { root: root, calls: calls, tools: buildTools(deps) };
}

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("the row question counts an archived change from the file that moved, running no command", async () => {
	const h = host();
	const answer = textOf(await tool(h, "openspec_read").execute("f1", { action: "rows", args: { change: FINISHED_NAME } }));
	assert.ok(answer.includes("0 open of 11 tasks (11 closed)"), "the archived checklist was not counted: " + answer.slice(0, 400));
	assert.ok(answer.includes(join(h.root, "openspec", "changes", "archive", FINISHED_NAME, "tasks.md")), "the answer does not name the file it counted: " + answer.slice(0, 400));
	assert.equal(h.calls.cli.length, 0, "a command ran for a change the command-line program does not answer: " + JSON.stringify(h.calls.cli));
	assert.match(answer, /archive/, "the answer does not say the change is finished work read from the archive: " + answer.slice(0, 400));
});

test("the bare name of an archived change reaches the dated directory it moved into", async () => {
	const h = host();
	const answer = textOf(await tool(h, "openspec_read").execute("f2", { action: "rows", args: { change: FINISHED_BARE } }));
	assert.ok(answer.includes(FINISHED_NAME), "the dated directory is not named: " + answer.slice(0, 400));
	assert.ok(answer.includes("0 open of 11 tasks (11 closed)"), "the bare name did not reach the checklist: " + answer.slice(0, 400));
});

test("a bare name reaching two archived directories is answered with both, never with a guess", async () => {
	const h = host(["2026-11-20-the-ambiguous-change", "2026-11-21-the-ambiguous-change"]);
	const answer = textOf(await tool(h, "openspec_read").execute("f3", { action: "rows", args: { change: "the-ambiguous-change" } }));
	assert.match(answer, /2026-11-20-the-ambiguous-change/, "the first candidate is not named: " + answer.slice(0, 400));
	assert.match(answer, /2026-11-21-the-ambiguous-change/, "the second candidate is not named: " + answer.slice(0, 400));
});

test("the active-change question asked with the archived flag lists the archive with its states", async () => {
	const h = host();
	const answer = textOf(await tool(h, "openspec_read").execute("f4", { action: "changes", args: { archived: true } }));
	assert.ok(answer.includes(FINISHED_NAME) && answer.includes("2026-11-26-a-change-left-open") && answer.includes("2026-11-25-a-move-with-no-checklist"), "an archived change is missing from the list: " + answer.slice(0, 600));
	assert.match(answer, /finished work/, "a change with every row closed is not marked finished: " + answer.slice(0, 600));
	assert.match(answer, /2 open of 3/, "the archive that left rows open does not name its open count: " + answer.slice(0, 600));
	assert.match(answer, /no checklist/, "a move that carried no checklist is not named as one: " + answer.slice(0, 600));
	assert.ok(!answer.includes("the-active-change"), "the active change leaked into the archived list: " + answer.slice(0, 600));
});

test("a per-artifact question about an archived change names the directory and the question that answers", async () => {
	const h = host();
	for (const action of ["status", "linked", "validate", "instructions"]) {
		const args = action === "validate"
			? { item: FINISHED_NAME }
			: action === "instructions"
				? { change: FINISHED_NAME, kind: "tasks" }
				: { change: FINISHED_NAME };
		const answer = textOf(await tool(h, "openspec_read").execute("f5-" + action, { action: action, args: args }));
		assert.match(answer, /openspec_read:/, action + " did not refuse: " + answer.slice(0, 300));
		assert.ok(answer.includes(join(h.root, "openspec", "changes", "archive", FINISHED_NAME)), action + " does not name the archived directory: " + answer.slice(0, 300));
		assert.doesNotMatch(answer, /openspec_read \{ action/, action + " refusal names a call to make instead of stopping at what it found: " + answer.slice(0, 300));
	}
	assert.equal(h.calls.cli.length, 0, "a refused per-artifact question ran a command: " + JSON.stringify(h.calls.cli));
});

test("the tool's own description names the archive reading and the store at either level", () => {
	const h = host();
	const description = tool(h, "openspec_read").description;
	assert.ok(description.includes("a change that lives in openspec/changes/archive/ is answered by the row question"), "the description does not name the archived reading: " + description.slice(0, 400));
	assert.ok(description.includes("a store may sit inside args or at the top of the call"), "the description does not name the accepted store level: " + description.slice(0, 400));
	const lines = tool(h, "openspec_read").promptGuidelines || [];
	assert.ok(lines.some((l) => l.includes("openspec/changes/archive")), "no guideline points at the archive reading: " + lines.join(" | ").slice(0, 400));
});

// Row 2.4: the archived list measured on the machine (177 archived changes in the pibot root) ran to 178 lines
// and stopped mid-row - "[ ] 8.2 Row 1.1 places goal names in the sh" - the same mid-document stop the
// repository's own spec-too-big requirement refuses for a spec. Counts stay whole; the bound cuts the list.
test("the archived list bounds what it lists and keeps its counts whole (2.4)", async () => {
	const h = host([], { maxAnswerChars: 1200 });
	const archive = join(h.root, "openspec", "changes", "archive");
	const long = "a criterion long enough that forty of these together overflow the bound this call keeps";
	for (let i = 1; i <= 37; i++) {
		const dir = join(archive, "2026-10-" + String(i).padStart(2, "0") + "-an-archive-with-rows-left-open-" + i);
		mkdirSync(dir, { recursive: true });
		writeFileSync(join(dir, "tasks.md"), "# Tasks\n\n## 1. Work\n\n- [x] 1.1 A closed row\n  Verify: a test.\n\n- [ ] 1.2 A row whose title runs on so a cut lands inside it " + i + "\n  Verify: " + long + ".\n");
	}
	const answer = textOf(await tool(h, "openspec_read").execute("f6", { action: "changes", args: { archived: true } }));
	assert.ok(!answer.includes("the answer is cut at"), "the answer stopped mid-document: " + answer.slice(-240));
	assert.match(answer, /40 archived changes/, "the whole counts are missing: " + answer.slice(0, 300));
	assert.match(answer, /left out/, "the omissions are not named: " + answer.slice(-300));
	const listed = answer.split("\n").filter((l) => /^  2026-/.test(l));
	assert.ok(listed.length > 0 && listed.length < 40, "the list is neither present nor whole: " + listed.length);
	for (const line of listed) assert.ok(!/ (the|it|in)$/.test(line.trim()), "a listed line is broken mid-row: " + line);
});

