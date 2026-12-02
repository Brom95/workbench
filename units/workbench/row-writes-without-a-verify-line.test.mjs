// Row 1.1 of the-verify-line-leaves-the-checklist: openspec_write action row writes a row from the work the call
// names - the files it touches, a note it carries - and the checklist line it writes carries no Verify line. A row
// call naming nothing beside its title is refused, and the refusal names the row and what the call lacks.
// Red first (2026-12-02): today the call answers that Verify is required.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL = String.fromCharCode(10);
const CHANGE = "row-no-verify-planted-change";
const TITLE = "A planted row written without a promise";
const STAGES = { stages: { explore: { state: "approved", at: "2026-12-02", set_at: "2026-12-02T09:00:00Z", set_by: "the reader", reason: "planted for row 1.1" }, propose: { state: "approved", at: "2026-12-02", set_at: "2026-12-02T09:00:00Z", set_by: "the reader", reason: "planted for row 1.1" } } };

function planted() {
	const root = mkdtempSync(join(tmpdir(), "row-no-verify-"));
	const dir = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(dir, "specs"), { recursive: true });
	writeFileSync(join(dir, "proposal.md"), "# Proposal" + NL + NL + "## Why" + NL + NL + "A planted change holds a row." + NL + NL + "## What Changes" + NL + NL + "- A planted row is worked." + NL + NL + "## Capabilities" + NL + NL + "### New Capabilities" + NL + NL + "None." + NL + NL + "### Modified Capabilities" + NL + NL + "None." + NL + NL + "## Impact" + NL + NL + "- The planted files." + NL);
	writeFileSync(join(dir, "tasks.md"), "# Tasks" + NL + NL + "## 1. The planted group" + NL + NL + "- [ ] 1.1 A planted row waits for its work." + NL);
	writeFileSync(join(dir, "work.json"), JSON.stringify(STAGES, null, 2) + NL);
	const built = buildTools(makeDeps({ cwd: () => root, log: () => {} }), makeWorkState());
	const named = (name) => {
		const tool = built.filter((t) => t.name === name)[0];
		assert(tool !== undefined, "no " + name + " tool was registered: " + built.map((t) => t.name).join(", "));
		return tool;
	};
	return { root, dir, write: named("openspec_write") };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

test("a row call writes its line without a Verify line beside it (1.1)", async () => {
	const f = planted();
	try {
		const answer = await f.write.execute("rw-1", { action: "row", change: CHANGE, project: f.root, title: TITLE, files: ["units/workbench/index.ts"], notes: ["planted for row 1.1"] });
		const tasks = readFileSync(join(f.dir, "tasks.md"), "utf8");
		assert(tasks.includes(TITLE), "the row did not reach the checklist: " + bodyOf(answer).slice(0, 300));
		assert(!/Verify/i.test(tasks), "the checklist the tool wrote carries a Verify line: " + tasks.slice(0, 400));
	} finally { rmSync(f.root, { recursive: true, force: true }); }
});

test("a row call naming no file and no note is refused and names the row it refused (1.1)", async () => {
	const f = planted();
	try {
		const answer = await f.write.execute("rw-2", { action: "row", change: CHANGE, project: f.root, title: "A planted row with nothing attached" });
		const said = bodyOf(answer);
		assert(answer.details && answer.details.refused === true, "the bare row call was not refused: " + said.slice(0, 300));
		assert(said.includes("A planted row with nothing attached"), "the refusal did not name the row: " + said.slice(0, 300));
		const tasks = readFileSync(join(f.dir, "tasks.md"), "utf8");
		assert(!tasks.includes("A planted row with nothing attached"), "the refused row was written anyway: " + tasks.slice(0, 300));
	} finally { rmSync(f.root, { recursive: true, force: true }); }
});
