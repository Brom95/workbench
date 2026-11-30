// The standing measure over the machine's own skills. Skill-Pro (arXiv 2602.01869v2) defines a skill by three
// parts in natural language - when it applies, what following it consists of, where it ends - and this check
// holds the repository's installed skills to that shape, printing one row per skill that a skill edit must
// quote with the old text and with the new.
//   bun test measure/skill-structure.test.mjs
//
// Written red first in change skills-carry-their-end-and-a-measured-edit-gate: before it, 0 of the four skills
// named an end (grep for "Stop when|termination|ends when" over tools/agent-skills/*/SKILL.md returned no
// closing condition), and measure/skill-structure-scan.mjs did not exist at all.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const SCAN = join(HERE, "skill-structure-scan.mjs");
const REPO_SKILLS = join(HERE, "..", "skills");

function runScan(args, agentHome) {
  const env = agentHome ? { ...process.env, PI_AGENT_HOME: agentHome } : process.env;
  return spawnSync(process.execPath, [SCAN, ...args], { encoding: "utf8", env });
}

function writeSkill(dir, name, lines) {
  mkdirSync(join(dir, name), { recursive: true });
  writeFileSync(join(dir, name, "SKILL.md"), lines.join("\n"));
}

test("the standing measure prints one row per installed skill, with the numbers a skill edit quotes", () => {
  const dir = mkdtempSync(join(tmpdir(), "skill-scan-"));
  try {
    writeSkill(dir, "sample-skill", [
      "---",
      "name: sample-skill",
      "description: Use when a skill needs an end section.",
      "---",
      "",
      "# Sample",
      "",
      "## When this skill applies",
      "",
      "A fixture for the measure.",
      "",
      "## What following it consists of",
      "",
      "One step.",
      "",
      "## Where this skill ends",
      "",
      "When the section exists.",
      "",
    ]);
    const result = runScan([`--skills-dir=${dir}`]);
    const out = String(result.stdout || "");
    assert.equal(result.status, 0, `scan exited ${result.status}: ${result.stderr}`);
    const row = out.split("\n").find((line) => line.startsWith("sample-skill "));
    assert.ok(row, `no row for the fixture skill in:\n${out}`);
    assert.match(row, /chars=\d+/);
    assert.match(row, /longSentences=\d+/);
    assert.match(row, /activation=yes/);
    assert.match(row, /procedure=yes/);
    assert.match(row, /end=yes/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a skill with no end fails the standing check, naming the missing part", () => {
  const dir = mkdtempSync(join(tmpdir(), "skill-scan-"));
  try {
    writeSkill(dir, "no-end-skill", [
      "---",
      "name: no-end-skill",
      "description: Use when the measure must catch a skill that never says where it stops.",
      "---",
      "",
      "# No end",
      "",
      "## When this skill applies",
      "",
      "A fixture.",
      "",
      "## What following it consists of",
      "",
      "A procedure with no closing condition.",
      "",
    ]);
    const result = runScan([`--skills-dir=${dir}`]);
    const out = String(result.stdout || "");
    assert.notEqual(result.status, 0, `a skill with no end passed the check:\n${out}`);
    assert.match(out, /no-end-skill .*end=no/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("every skill the repository installs states its three parts", () => {
  const result = runScan(["--skills-dir=" + REPO_SKILLS]);
  const out = String(result.stdout || "");
  assert.equal(result.status, 0, `a machine skill is missing a part it must state:\n${out}\n${result.stderr}`);
  // The repository's own skills. ask-the-master is not here: it exists to reach the reader through the bridge's
  // dialog, so it travels with the bridge unit and is checked by the bridge's own suite.
  for (const name of ["openspec-artifact-writing", "openspec-pipeline", "review-agent-tools"]) {
    assert.match(out, new RegExp(`^${name} .*activation=yes procedure=yes end=yes`, "m"), `no complete row for ${name}:\n${out}`);
  }
});

test("the measure reads the installed copies the machine declares, not a directory it happens to sit in (1.3)", () => {
  const home = mkdtempSync(join(tmpdir(), "skill-scan-rig-"));
  const pkg = join(home, "packages", "pi-workbench");
  const threeParts = (name) => [
    "---",
    "name: " + name,
    "description: Use when the scan must show that it reads the skills a declared package installs.",
    "---",
    "",
    "# " + name,
    "",
    "## When this skill applies",
    "",
    "A run stands in the planted situation.",
    "",
    "## What following it consists of",
    "",
    "Read the planted record, name the finding, choose the outcome.",
    "",
    "## Where it ends",
    "",
    "It ends when the planted finding has an outcome named.",
    "",
  ];
  const plantedSkills = join(pkg, "skills");
  writeSkill(plantedSkills, "planted-pipeline", threeParts("planted-pipeline"));
  writeSkill(plantedSkills, "planted-writing", threeParts("planted-writing"));
  mkdirSync(join(pkg, "units"), { recursive: true });
  writeFileSync(join(pkg, "package.json"), JSON.stringify({ name: "pi-workbench", pi: { skills: ["./skills"] } }));
  writeFileSync(join(home, "settings.json"), JSON.stringify({ packages: ["packages/pi-workbench"] }));
  const result = runScan([], home);
  const out = String(result.stdout || "");
  assert.equal(result.status, 0, `scan over a planted installed rig failed:\n${out}\n${result.stderr}`);
  assert.match(out, /^skills from /m);
  for (const name of ["planted-pipeline", "planted-writing"]) {
    assert.match(out, new RegExp(`^${name} `, "m"), `no row for the planted installed skill ${name}:\n${out}`);
  }
});

// The headings the artifact-writing skill's own text sends a reader to. A pointer that names a section is only a
// pointer when the section is there. This guard came here with the skill, out of the installer test of the repository
// that used to write it (pibot tools/agent-skills/installer.test.mjs, before row 1.1 of
// each-extension-stands-in-its-own-repository moved the skill).
test("the artifact-writing skill carries the sections its pointer sends a reader to", () => {
  const head = readFileSync(join(REPO_SKILLS, "openspec-artifact-writing", "SKILL.md"), "utf8");
  for (const heading of [/## Name what changes, not the mechanism/, /## The Verify line has to be able to fail/, /## MODIFIED means copied/]) {
    assert.ok(heading.test(head), `the skill must carry the section ${heading}: ${head.slice(0, 200)}`);
  }
});
