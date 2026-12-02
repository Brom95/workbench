// Rows 1.1-1.2 of the-goal-follows-his-approval-and-the-archive: the reader's word of 2026-11-30 - "Цель
// автоматически взводится после того, как пользователь одобрил этап propose, который должен быть после одобренного
// explore", and "Ты не приступаешь к работе над изменениями, пока пользователь не одобрил этого".
//
// The fixture shapes are copied from this change's design.md: decision 2 - the approvals stand in the change's
// own work record beside the goal, as { state, at, set_at, set_by, reason }; decision 1 - the approval arrives
// through the call that carries his word, with his hand named.
//
// Run: bun test units/workbench/goal-arms-on-approved-propose.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const CH = "a-change-awaiting-his-word";
const TASKS = "# Tasks\n\n## 1. The stage he has not approved\n\n- [ ] 1.1 the one row\n  Verify: a measurement that can fail.\n";
const EXPLORE_OK = { state: "approved", at: "2026-11-30", set_at: "2026-11-30T12:00:00Z", set_by: "the reader", reason: "his word: explore read and approved" };

function fixture(options = {}) {
	const root = mkdtempSync(join(tmpdir(), "goal-approval-"));
	const dir = join(root, "openspec", "changes", CH);
	mkdirSync(dir, { recursive: true });
	// A directory the project keeps no change under is refused for what it holds, and that refusal comes first;
	// these cases are about the approval a change stands on, so each directory is a change.
	writeFileSync(join(dir, "proposal.md"), "# Why\n\nThe change was opened before its approval question.\n");
	if (options.tasks !== false) writeFileSync(join(dir, "tasks.md"), TASKS);
	if (options.record) writeFileSync(join(dir, "work.json"), `${JSON.stringify(options.record, null, 2)}\n`);
	for (const extra of options.others || []) {
		const other = join(root, "openspec", "changes", extra.name);
		mkdirSync(other, { recursive: true });
		writeFileSync(join(other, "tasks.md"), "# Tasks\n\n## 1. Work\n\n- [ ] 1.1 a row of the other change\n  Verify: its own measurement.\n");
		writeFileSync(join(other, "work.json"), `${JSON.stringify({ goal: extra.goal }, null, 2)}\n`);
	}
	return { root, dir };
}

async function ask(root, name, params, logs) {
	const deps = makeDeps({ cwd: () => root, log: (line) => { if (logs) logs.push(line); } });
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === name)[0];
	const answer = await tool.execute("call-1", params);
	return { text: answer.content[0].text, details: answer.details };
}

function readRecord(dir) {
	try {
		return JSON.parse(readFileSync(join(dir, "work.json"), "utf8"));
	} catch {
		return null;
	}
}

test("an artifact write is refused while the change holds no approval of its explore (1.1)", async () => {
	const { root, dir } = fixture({ tasks: false });
	const answer = await ask(root, "openspec_write", { action: "artifact", kind: "tasks", change: CH, content: TASKS });
	assert(!existsSync(join(dir, "tasks.md")), `the artifact door wrote tasks.md while no approval of explore stands: ${answer.text.slice(0, 200)}`);
	assert.match(answer.text, /explore/, `the refusal does not name the stage whose word is missing: ${answer.text.slice(0, 200)}`);
	assert.doesNotMatch(answer.text, /openspec_work \{/, "the refusal names a call to make instead of stopping at the stage whose word is missing: " + answer.text.slice(0, 200));
});

test("the next row is refused while the change holds no approval of its propose (1.1)", async () => {
	const { root } = fixture({ record: { stages: { explore: EXPLORE_OK } } });
	const answer = await ask(root, "openspec_work", { action: "next", change: CH });
	assert.match(answer.text, /propose/, `the work door offered a row while no approval of propose stands: ${answer.text.slice(0, 300)}`);
	assert.equal(answer.details && answer.details.row, undefined, `the work door still handed the row number: ${JSON.stringify(answer.details)}`);
});

test("his approval of the propose stage arms the goal active with his hand and the moment (1.2)", async () => {
	const { root, dir } = fixture({ record: { stages: { explore: EXPLORE_OK } } });
	const answer = await ask(root, "openspec_work", { action: "approve", change: CH, stage: "propose", whose: "the reader", reason: "the reader's word of 2026-11-30: proceed with this change" });
	const record = readRecord(dir);
	assert(record && record.goal, `no goal was armed by his approval of propose: ${answer.text.slice(0, 300)}`);
	assert.equal(record.goal.state, "active", `the goal armed by his approval is not active: ${JSON.stringify(record.goal)}`);
	assert.equal(record.goal.set_by, "the reader", `the goal armed by his approval names another hand: ${JSON.stringify(record.goal)}`);
	assert.match(String(record.goal.set_at || ""), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, `the arming carries no moment to the second: ${JSON.stringify(record.goal)}`);
	const staged = record.stages && record.stages.propose;
	assert(staged && staged.state === "approved", `the approval itself was not recorded beside the goal: ${JSON.stringify(record.stages)}`);
	assert.equal(staged.set_by, "the reader", `the approval names another hand than the reader's: ${JSON.stringify(staged)}`);
	assert.match(answer.text, /active/, `the answer does not quote the armed goal: ${answer.text.slice(0, 300)}`);
});

test("an approval whose call names no reader hand is refused and writes nothing (1.2)", async () => {
	const { root, dir } = fixture({ record: { stages: { explore: EXPLORE_OK } } });
	const before = readRecord(dir);
	await ask(root, "openspec_work", { action: "approve", change: CH, stage: "propose", reason: "the agent's own reading of what he meant" });
	const after = readRecord(dir);
	assert(JSON.stringify(before) === JSON.stringify(after), `an approval taken without his hand named still wrote the record: ${JSON.stringify(after)}`);
});

test("the state answer names both approvals when only explore stands approved (1.3)", async () => {
	const { root } = fixture({ record: { stages: { explore: EXPLORE_OK } } });
	const answer = await ask(root, "openspec_work", { action: "state", change: CH });
	assert.match(answer.text, /explore: approved by the reader at 2026-11-30T12:00:00Z/, `the state answer does not quote the approval that stands: ${answer.text.slice(0, 300)}`);
	assert.match(answer.text, /propose: no approval recorded/, `the state answer does not say the approval that is missing: ${answer.text.slice(0, 300)}`);
});

test("an approval that would arm a second goal in the same project is refused naming both changes (1.2)", async () => {
	const { root, dir } = fixture({
		record: { stages: { explore: EXPLORE_OK } },
		others: [{ name: "another-change-holding-the-goal", goal: { state: "active", reason: "the work is carried on", set_by: "agent", set_at: "2026-11-30T11:00:00Z" } }],
	});
	const answer = await ask(root, "openspec_work", { action: "approve", change: CH, stage: "propose", whose: "the reader", reason: "his word: propose approved" });
	const record = readRecord(dir);
	assert(!(record && record.goal), `a second goal was armed in a project that already holds one: ${JSON.stringify(record)}`);
	assert.match(answer.text, /another-change-holding-the-goal/, `the refusal does not name the change holding the armed goal: ${answer.text.slice(0, 300)}`);
});
