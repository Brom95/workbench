// The boundary must bind to the change that holds the active goal, not to a held change the session took earlier
// and that another session has since archived. Today core.chooseChange prefers the held name even when it is no
// longer an open change, so boundaryContinue reads a record that does not exist and ends the pushing with
// "no approval of its explore stage" while an open change with an active goal and open rows stands.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boundaryContinue, makeDeps, makeWorkState } from "./index.ts";

const TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [ ] 1.1 The row the active change still holds",
	"  Verify: the case names it and passes.",
	"",
].join("\n");

const RECORD = {
	stages: { explore: { state: "approved", at: "2026-12-19", set_at: "2026-12-19T17:45:02Z", set_by: "the reader", reason: "his approval of explore" } },
	goal: { state: "active", reason: "armed by his approval of explore", at: "2026-12-19", set_at: "2026-12-19T17:45:02Z", set_by: "the reader", holder: "", left_row: "", unfinished_at: "", unfinished_row: "", history: [] },
};

test("a held change that was archived does not end the pushing over an open change with an active goal", async () => {
	const root = mkdtempSync(join(tmpdir(), "stale-held-"));
	const dir = join(root, "openspec", "changes", "active-change");
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), TASKS);
	writeFileSync(join(dir, "work.json"), JSON.stringify(RECORD, null, 2) + "\n");
	const work = makeWorkState();
	work.heldChange = "archived-change";
	try {
		const deps = makeDeps({ cwd: () => root, log: () => undefined });
		const got = await boundaryContinue(deps, work)({ project: root, aborted: false, messages: [] });
		assert.equal(got.kind, "continue", "the pushing must carry on over the open change, not end on the archived one: " + got.kind + " - " + got.say);
		assert.equal(got.entry && got.entry.customType, "openspec-work-next-task", "the hand is the next row of the open change: " + JSON.stringify(got.entry && got.entry.customType));
		assert.match(String(got.entry && got.entry.content), /the change is active-change\./, "the hand names the open change: " + String(got.entry && got.entry.content).slice(0, 400));
		assert.match(String(got.entry && got.entry.content), /row 1\.1/, "and hands its open row: " + String(got.entry && got.entry.content).slice(0, 400));
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
