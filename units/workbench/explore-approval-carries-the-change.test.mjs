// Rows 1.1-1.3 of openspec/changes/the-explore-approval-carries-the-change-to-its-archive. The reader's word of
// 2026-12-03 («После одобрения explore работа должна продолжаться до архивации без подтверждений и завершаться
// самостоятельной архивацией», and the same word tapped over the options of that explore: one word on the explore)
// retires the propose approval, so one approval of his carries a change from its artifacts through its rows to its archive.
//
// The file stands in place of openspec/changes/mastery-question-pipeline/units/work-goal-approval.test.mjs; the cases
// that change wrote are carried here in the shape the one-stage record gives them. Run against the tree of 2026-12-03 the
// arming cases are red for the reason this change exists: units/workbench/index.ts writes stages explore and propose,
// arms the goal on the propose approval, and refuses a row ask whose propose holds no approval. The archive row (2.1)
// is measured in units/workbench/archive-clears-the-goal.test.mjs and is not restated here.
//
// Run: bun test --timeout 30000 units/workbench/explore-approval-carries-the-change.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

// The change ids of a fixture carry neither stage word, so that a sentence the tool answers with is read as itself.
const CH = "the-change-under-test";
const OTHER = "the-change-already-armed";
// The stage the reader's word no longer clears, named by the approval this change retires.
const RETIRED_STAGE = "propose";
const TASKS = "# Tasks\n\n## 1. Work\n\n- [ ] 1.1 the first row\n  Verify: it was measured, and the line says so.\n";
const PROJECT = "# Project\n\n## Goal\n\n- Prove the approval a change holds.\n\n## Constraints\n\n- No constraint.\n\n## Decisions\n\n- Decision: one word on the explore carries the change. (accepted 2026-12-03)\n";

// A fixture root with one open change, and - for the arming case that needs a goal already held - a second open change
// whose work.json carries the project's active goal. The live shape of both is the shape units/workbench/index.ts
// itself writes: work.json under the change directory, goal.state "active", stages named by the reader.
function fixture(options) {
  const root = mkdtempSync(join(tmpdir(), "explore-approval-carries-the-change-"));
  mkdirSync(join(root, "openspec", "changes", CH), { recursive: true });
  writeFileSync(join(root, "openspec", "changes", CH, "tasks.md"), TASKS, "utf8");
  // A change the project holds, in the shape openspec_change writes it: the gate that guards the artifacts reads the
  // record only for a change directory that already carries a file of its own (units/workbench/index.ts:2538).
  writeFileSync(join(root, "openspec", "changes", CH, ".openspec.yaml"), "schema: spec-driven\n", "utf8");
  writeFileSync(join(root, "openspec", "project.md"), PROJECT, "utf8");
  if (options && options.otherGoalArmed) {
    mkdirSync(join(root, "openspec", "changes", OTHER), { recursive: true });
    writeFileSync(join(root, "openspec", "changes", OTHER, "tasks.md"), TASKS, "utf8");
    writeFileSync(join(root, "openspec", "changes", OTHER, ".openspec.yaml"), "schema: spec-driven\n", "utf8");
    writeFileSync(
      join(root, "openspec", "changes", OTHER, "work.json"),
      JSON.stringify({
        change: OTHER,
        goal: { state: "active", reason: "armed by his approval of explore: The goal already held.", at: "2026-12-01", set_at: "2026-12-01T09:00:00Z", set_by: "the reader", history: [] },
        tasks: {},
        stages: { explore: { state: "approved", at: "2026-12-01", set_at: "2026-12-01T09:00:00Z", set_by: "the reader", reason: "The goal already held." } },
      }),
      "utf8",
    );
  }
  return root;
}

const workJson = (root, change) => join(root, "openspec", "changes", change, "work.json");
const recordOf = (root, change) => (existsSync(workJson(root, change)) ? JSON.parse(readFileSync(workJson(root, change), "utf8")) : null);

function ask(root, name) {
  const tool = buildTools(makeDeps({ cwd: () => root, log: () => undefined }), makeWorkState()).find((t) => t.name === name);
  if (!tool) throw new Error("no tool named " + name);
  return async (args) => String((await tool.execute("call-" + name, args)).content[0].text);
}

test("an artifact write is refused while the change holds no approval of its explore", async () => {
  // The gate his word closes, carried over from the pipeline change: the explore approval, not a second one.
  const root = fixture();
  try {
    const write = ask(root, "openspec_write");
    const text = await write({ action: "artifact", kind: "proposal", change: CH, content: "# Proposal\n\n## Why\n\nA claim that stands on its own.\n" });
    assert.match(text, /holds no approval of its explore stage/);
    assert.equal(recordOf(root, CH), null, "the refused write left a work.json behind");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("his approval of the explore stage arms the goal active under his hand and to the second", async () => {
  const root = fixture();
  try {
    const work = ask(root, "openspec_work");
    const text = await work({ action: "approve", change: CH, stage: "explore", whose: "the reader", reason: "One word on the explore.", goalText: "Carry the change to its archive." });
    assert.match(text, /the goal was armed by this approval/);
    const record = recordOf(root, CH);
    assert(record && record.goal, "the approval wrote no goal: " + JSON.stringify(record));
    assert.equal(record.goal.state, "active");
    assert.equal(record.goal.set_by, "the reader");
    assert.match(record.goal.set_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    assert.match(record.goal.reason, /One word on the explore/);
    assert.equal(record.stages.explore.state, "approved");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an approval whose call carries no word of his is refused and writes nothing", async () => {
  const root = fixture();
  try {
    const work = ask(root, "openspec_work");
    const text = await work({ action: "approve", change: CH, stage: "explore", goalText: "An approval the machine takes for itself." });
    assert.match(text, /whose: "the reader"/);
    assert.equal(recordOf(root, CH), null, "the refused approval left a work.json behind");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the next row is offered on the strength of his explore approval", async () => {
  const root = fixture();
  try {
    const work = ask(root, "openspec_work");
    await work({ action: "approve", change: CH, stage: "explore", whose: "the reader", reason: "One word on the explore.", goalText: "Carry the change to its archive." });
    const text = await work({ action: "next", change: CH });
    assert.match(text, /row 1\.1/);
    assert.doesNotMatch(text, /holds no approval of its propose stage/);
    assert.equal(recordOf(root, CH).goal.state, "active");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an approval naming the stage his word no longer clears is refused and writes nothing", async () => {
  const root = fixture();
  try {
    const work = ask(root, "openspec_work");
    const text = await work({ action: "approve", change: CH, stage: RETIRED_STAGE, whose: "the reader", reason: "The word he no longer gives.", goalText: "Carry the change to its archive." });
    assert.match(text, /explore/);
    const record = recordOf(root, CH);
    assert(record === null || record.stages[RETIRED_STAGE] === undefined, "the refused approval wrote a stage he no longer approves: " + JSON.stringify(record));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the state answer of a change approved at explore names that approval and no sentence about the retired stage", async () => {
  const root = fixture();
  try {
    const work = ask(root, "openspec_work");
    await work({ action: "approve", change: CH, stage: "explore", whose: "the reader", reason: "One word on the explore.", goalText: "Carry the change to its archive." });
    const text = await work({ action: "state", change: CH });
    assert.match(text, /explore: approved by the reader/);
    assert.doesNotMatch(text, /propose: no approval recorded/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an approval that would arm a second goal in the same project is refused naming both changes", async () => {
  const root = fixture({ otherGoalArmed: true });
  try {
    const work = ask(root, "openspec_work");
    const text = await work({ action: "approve", change: CH, stage: "explore", whose: "the reader", reason: "A second goal.", goalText: "Carry the change to its archive." });
    assert.match(text, new RegExp(CH));
    assert.match(text, new RegExp(OTHER));
    assert.match(text, /one project carries one active goal/i);
    const record = recordOf(root, CH);
    assert(record === null || record.goal === null || record.goal.state !== "active", "the refused approval armed a second goal: " + JSON.stringify(record));
    assert.equal(recordOf(root, OTHER).goal.state, "active");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
