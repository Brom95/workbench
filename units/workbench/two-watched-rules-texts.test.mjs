// Row 1.1 of rules-carry-routes-and-machine-rules-stand-alone: the machine's rules stand in their own watched
// text beside the reader's, each arriving as its own marked block, and each re-read when its own file moves.
//
// Run: bun test --timeout 30000 units/workbench/two-watched-rules-texts.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { machineRulesPathOf, markedMachineRulesBlock, rulesReadingsOf } from "./kernel.js";

const READER_TEXT = "- **A rule of his own.** How he wants a report drafted.\n";
const MACHINE_TEXT = "- **A rule of the machine.** Every call goes through a script.\n";

function homeWith(files) {
  const home = mkdtempSync(join(tmpdir(), "two-watched-rules-texts-"));
  for (const name of Object.keys(files)) writeFileSync(join(home, name), files[name]);
  const logs = [];
  const deps = {
    agentHome: () => home,
    dataHome: () => home,
    sourceRoot: () => home,
    readFile: (p) => readFileSync(p, "utf8"),
    writeFile: (p, content) => writeFileSync(p, content),
    mkdir: (p) => mkdirSync(p, { recursive: true }),
    stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
    envValue: () => "",
    log: (line) => { logs.push(String(line)); },
  };
  return { deps, home, logs };
}

test("both rules texts are read and each names its own path and moment", () => {
  const { deps, home } = homeWith({ "RULES.md": READER_TEXT, "MACHINE_RULES.md": MACHINE_TEXT });
  const pair = rulesReadingsOf(deps);
  assert.equal(pair.reader.livePath, join(home, "RULES.md"), "the reader's text is not the one read: " + JSON.stringify(pair.reader && pair.reader.livePath));
  assert.equal(pair.machine.livePath, join(home, "MACHINE_RULES.md"), "the machine text is not read from its own file: " + JSON.stringify(pair.machine && pair.machine.livePath));
  assert.equal(pair.machine.text, MACHINE_TEXT.trimEnd(), "the machine text was not carried whole");
  assert.ok(pair.reader.readAt && pair.machine.readAt, "a reading names no moment: " + JSON.stringify([pair.reader && pair.reader.readAt, pair.machine && pair.machine.readAt]));
  assert.equal(machineRulesPathOf(deps), join(home, "MACHINE_RULES.md"), "the machine rules path is not named at the top level of the agent home");
});

test("the machine text moving re-reads only the machine text", () => {
  const { deps } = homeWith({ "RULES.md": READER_TEXT, "MACHINE_RULES.md": MACHINE_TEXT });
  rulesReadingsOf(deps);
  writeFileSync(join(deps.agentHome(), "MACHINE_RULES.md"), MACHINE_TEXT + "- **One more rule of the machine.** The guard names both texts.\n");
  const second = rulesReadingsOf(deps);
  assert.equal(second.machine.reRead, true, "the moved machine text was held rather than re-read");
  assert.equal(second.reader.reRead, false, "the reader's text was opened again for a change in the machine text");
  assert.ok(second.machine.text.includes("The guard names both texts"), "the moved machine rule is not in the reading: " + JSON.stringify(second.machine.text));
});

test("an absent machine text names the path and composes nothing in its place", () => {
  const { deps, home, logs } = homeWith({ "RULES.md": READER_TEXT });
  const pair = rulesReadingsOf(deps);
  assert.ok(String(pair.machine.problem).includes(join(home, "MACHINE_RULES.md")), "the missing machine text is not named: " + JSON.stringify(pair.machine));
  assert.equal(pair.machine.text, "", "a machine rules text was invented for a file that is not there");
  assert.equal(markedMachineRulesBlock(deps), "", "a marked machine block was composed from nothing");
  assert.ok(logs.some((line) => line.includes(join(home, "MACHINE_RULES.md"))), "the machine said nothing about the missing file: " + JSON.stringify(logs));
});
