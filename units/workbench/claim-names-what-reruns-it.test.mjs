// Row 3.2 of the-machine-stops-measuring-its-runs, under the added requirement "A claim about the machine is
// carried by a test result or a read-back": a finding about this machine stands on something the repository can
// re-run - a named test with its result, a file read back after the write, or a document with its address - and a
// finding nothing can re-run is named as read off the shape of the code. Three answers here: the review checklist
// carries the standard, the closed rows of this change carry what they were measured by, and a planted record that
// carries nothing re-runnable is named as carrying nothing re-runnable.
// Red first (2026-12-02): the checklist carries no such standard yet.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");
// Carried by the-tool-measurement-and-history-analysis-are-retired: the split that named the measurement child
// is retired, and the standard stands in the review checklist itself.
const CHECKLIST = join(ROOT, "skills", "review-agent-tools", "SKILL.md");
// The change whose closed rows this reads was archived on 2026-12-02; its checklist stands in the archive now.
const OWN_TASKS = join(ROOT, "openspec", "changes", "archive", "2026-12-02-the-machine-stops-measuring-its-runs", "tasks.md");

// What counts as re-runnable ground, in the words the machine writes into an evidence line.
const RE_RUNNABLE = /(bun test|bun run|install-extension\.sh|openspec_read|openspec_work|grep |ls |read back|typecheck|pass 0 fail|No such file or directory)/i;
const CLAIM = /(the machine|this machine|the extension|the unit|the tool|the suite|the check answers)/i;

function claimsOf(text) {
	return text.split("\n").filter((line) => CLAIM.test(line));
}

test("the review checklist states that a claim about the machine is carried by a re-runnable check (3.2)", () => {
	const body = readFileSync(CHECKLIST, "utf8");
	assert(/test result|read back|document with its address/i.test(body) && /read off the (shape of the )?code/i.test(body),
		`the review checklist names no standard that carries a claim about the machine: ${body.slice(0, 200)}`);
});

test("a planted record stating a machine claim with nothing re-runnable is named as carrying nothing re-runnable (3.2)", () => {
	const scratch = mkdtempSync(join(tmpdir(), "claim-carried-"));
	try {
		const path = join(scratch, "tasks.md");
		writeFileSync(path, "- [x] 1.1 A tool answers faster\n  Measured 2026-12-02: the machine answers the question in one call now.\n");
		const claims = claimsOf(readFileSync(path, "utf8"));
		assert(claims.length === 1, `the planted claim was not seen as a claim about the machine: ${JSON.stringify(claims)}`);
		assert(!RE_RUNNABLE.test(claims[0]), `the planted claim read as carried without a test, a read-back or a document: ${claims[0]}`);
		writeFileSync(path, "- [x] 1.1 A tool answers faster\n  Measured 2026-12-02: the machine answers the question in one call - bun test --timeout 30000 answers 3 pass 0 fail.\n");
		const carried = claimsOf(readFileSync(path, "utf8")).filter((line) => RE_RUNNABLE.test(line));
		assert(carried.length === 1, `the planted claim naming a test did not read as carried: ${readFileSync(path, "utf8")}`);
	} finally { rmSync(scratch, { recursive: true, force: true }); }
});

test("every closed row of this change names what re-runs its measurement (3.2)", () => {
	const body = readFileSync(OWN_TASKS, "utf8");
	const closed = body.split("\n").filter((line) => line.startsWith("- [x] "));
	assert(closed.length > 0, `no closed row was read: ${OWN_TASKS}`);
	const bare = body.split("\n").filter((line) => line.includes("Measured ") && CLAIM.test(line) && !RE_RUNNABLE.test(line));
	assert(bare.length === 0, `a closed row states a claim about the machine naming no test, no read-back and no document: ${bare.slice(0, 2).join(" | ").slice(0, 300)}`);
});
