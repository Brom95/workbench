// The test of row 1.3 of the-roots-above-a-session-are-named-within-a-bound: the sweep removes the scratch
// directories this repository's own sources create under the temporary directory, and touches nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sweepTempRoots, tempRootPrefixes } from "./temp-roots-sweep.mjs";

test("TestTheSweepTakesAwayTheScratchRootsOfThisRepository", () => {
  const scratch = mkdtempSync(join(tmpdir(), "sweep-probe-"));
  try {
    const scratch2 = mkdtempSync(join(tmpdir(), "sweep-probe-"));
    mkdirSync(join(scratch, "openspec"));
    writeFileSync(join(scratch, "keep.txt"), "x");
    const prefixes = ["sweep-probe-"];
    // Row 5.7 gave the sweep an age bound, because a scratch root touched in the last thirty minutes may belong to
    // a run still working in it. What this sweep exists to clear is a leftover, so both directories are aged here
    // the way a leftover is aged; TestTheSweepLeavesAScratchRootSomethingIsStillWorkingIn guards the young case.
    const leftover = new Date(Date.now() - 2 * 3600 * 1000);
    utimesSync(scratch, leftover, leftover);
    utimesSync(scratch2, leftover, leftover);
    const result = sweepTempRoots({ tmpDir: tmpdir(), prefixes: prefixes });
    assert(existsSync(scratch) === false, `the scratch root stands after the sweep: ${scratch}`);
    assert(existsSync(scratch2) === false, `and so does the second one: ${scratch2}`);
    assert(result.removed >= 2, `the sweep reported what it removed: ${JSON.stringify(result)}`);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
    rmSync(join(tmpdir(), "sweep-probe-leftover"), { recursive: true, force: true });
  }
});

test("TestTheSweepLeavesDirectoryNamesItDoesNotKnowAlone", () => {
  const foreign = mkdtempSync(join(tmpdir(), "not-this-repository-"));
  try {
    const result = sweepTempRoots({ tmpDir: tmpdir(), prefixes: ["sweep-probe-"] });
    assert(existsSync(foreign) === true, `a directory of another name was removed: ${foreign} (${JSON.stringify(result)})`);
  } finally {
    rmSync(foreign, { recursive: true, force: true });
  }
});

test("TestThePrefixesComeOutOfTheRepositorySources", () => {
  const prefixes = tempRootPrefixes(new URL("../", import.meta.url).pathname);
  assert(prefixes.length > 20, `the sweep found ${prefixes.length} prefixes in this repository's sources`);
  assert(prefixes.indexOf("archive-delta-") >= 0, `a prefix a test of this repository uses is missing from the list: ${prefixes.slice(0, 6).join(", ")}`);
});

// Row 5.7 of the-rules-and-tools-are-measured-then-cut. Measured 2026-11-28: the suite ran its sweep while a gate
// chain was mid-flight. The sweep took away the scratch root the gate process was standing in, the gate died with
// ENOENT inside its own directory walk, and its figures were never written. A sweep leaves alone a scratch root
// something is still working in.
test("TestTheSweepLeavesAScratchRootSomethingIsStillWorkingIn", () => {
  const stamp = Date.now();
  const live = tmpdir() + "/sweep-live-" + stamp;
  const aged = tmpdir() + "/sweep-aged-" + stamp;
  mkdirSync(live, { recursive: true });
  mkdirSync(aged, { recursive: true });
  const longAgo = new Date(Date.now() - 3 * 3600 * 1000);
  utimesSync(aged, longAgo, longAgo);
  try {
    const result = sweepTempRoots({ tmpDir: tmpdir(), prefixes: ["sweep-live-", "sweep-aged-"] });
    assert(existsSync(live) === true, `the sweep took away a scratch root something is working in: ${JSON.stringify(result.removed)}`);
    assert(existsSync(aged) === false, `the sweep left a scratch root three hours old: ${JSON.stringify(result.removed)}`);
  } finally {
    rmSync(live, { recursive: true, force: true });
    rmSync(aged, { recursive: true, force: true });
  }
});
