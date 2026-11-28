// The test of row 1.3 of the-roots-above-a-session-are-named-within-a-bound: the sweep removes the scratch
// directories this repository's own sources create under the temporary directory, and touches nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
