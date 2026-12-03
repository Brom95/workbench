// Rows 1.1 and 1.2 of the-workbench-journal-leaves-the-console-stream.
// The workbench journals what it did. Today that journal is written with console.error
// (units/workbench/index.ts defaultDeps, units/workbench/kernel.js defaultRulesSource) and the console client
// draws its own screen on the same stream (pi dist/core/output-guard.js takeOverStdout), so the journal lands on
// the operator's screen. This test holds the journal standing in a file under the agent home instead.
//
//   bun test --timeout 30000 units/workbench/journal-stands-in-a-file.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { makeDeps } from "./index.ts";
import { JOURNAL_DAY_BOUND_LINES, JOURNAL_DIR_NAME, journalFileOf } from "./journal.js";

function scratchAgentHome() {
  return mkdtempSync(join(tmpdir(), "journal-home-"));
}

function depsWithHome(home) {
  return makeDeps({ agentHome: () => home });
}

test("a journaled act stands in the day's file under the agent home before the run ends", () => {
  const home = scratchAgentHome();
  try {
    const deps = depsWithHome(home);
    deps.log("openspec-work-briefing: above 2 roots - pi-workbench, pibot");
    const file = journalFileOf(deps);
    assert.ok(existsSync(file), "the journal file stands at " + file);
    const body = readFileSync(file, "utf8");
    assert.match(body, /openspec-work-briefing: above 2 roots - pi-workbench, pibot/);
    assert.ok(file.includes(JOURNAL_DIR_NAME), "the journal file stands in the journal directory the machine names");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("a journaled act reaches neither the process error stream nor its standard output", () => {
  const home = scratchAgentHome();
  const onStderr = [];
  const onStdout = [];
  const realErr = process.stderr.write;
  const realOut = process.stdout.write;
  const SENTENCE = "openspec-work-loop: the archive of a change cleared the goal it held";
  process.stderr.write = ((chunk) => { onStderr.push(String(chunk)); return true; });
  process.stdout.write = ((chunk) => { onStdout.push(String(chunk)); return true; });
  try {
    depsWithHome(home).log(SENTENCE);
    assert.ok(!onStderr.some((w) => w.indexOf(SENTENCE) !== -1), "the journal line reached process.stderr");
    assert.ok(!onStdout.some((w) => w.indexOf(SENTENCE) !== -1), "the journal line reached process.stdout");
  } finally {
    process.stderr.write = realErr;
    process.stdout.write = realOut;
    rmSync(home, { recursive: true, force: true });
  }
});

test("the day file holds at most the bound of acts, the oldest journaled out first", () => {
  const home = scratchAgentHome();
  try {
    const deps = depsWithHome(home);
    for (let n = 1; n <= 2050; n += 1) deps.log(`act ${n} of 2050`);
    const lines = readFileSync(journalFileOf(deps), "utf8").split("\n").filter((line) => line.trim().length > 0);
    const acts = lines.filter((line) => /act \d+ of 2050/.test(line));
    assert.equal(lines.length, JOURNAL_DAY_BOUND_LINES, "the day file holds at most the bound of lines");
    assert.equal(acts.length, JOURNAL_DAY_BOUND_LINES - 1, "the file holds the newest acts plus the notice line");
    assert.match(acts[acts.length - 1], / act 2050 of 2050$/, "the newest act is held");
    assert.ok(!acts.some((line) => / act 1 of 2050$/.test(line)), "the oldest act was journaled out");
    assert.ok(!acts.some((line) => / act 51 of 2050$/.test(line)), "every act older than the bound was journaled out");
    assert.ok(acts.some((line) => / act 52 of 2050$/.test(line)), "the oldest act inside the bound is held");
    const notice = lines.find((line) => line.indexOf("journal bound") !== -1);
    assert.ok(notice, "the file carries the notice that the bound was reached");
    assert.match(notice, /journal bound: 51 oldest line\(s\) of this day.s journal have been dropped to hold the file at 2000 lines/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("the journal keeps one line per act, in the order the acts were journaled", () => {
  const home = scratchAgentHome();
  try {
    const deps = depsWithHome(home);
    deps.log("rules reminder: the line reaches the run again at tool call 6");
    deps.log("shell bound: call-7 named no stop time and was given 120 seconds");
    const lines = readFileSync(journalFileOf(deps), "utf8").split("\n").filter((l) => l !== "");
    assert.equal(lines.length, 2, "two acts, two lines");
    assert.match(lines[0], /rules reminder: the line reaches the run again at tool call 6$/);
    assert.match(lines[1], /shell bound: call-7 named no stop time and was given 120 seconds$/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
