// Row 1.1 and 1.2 of the-rules-tool-writes-to-a-named-place: the rules tool takes a target naming one of the
// machine's three rules places - machine to the machine rules text, user to the reader's rules text, project to
// the AGENTS.md of the project - and an optional path that works for the project target alone, naming which
// project under the working root the rule belongs to when that root holds several (the reader's word of
// 2026-12-05). Red first (2026-12-05, before the code): the tool answers the file shape only.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const RULE = "A rule about how one project is worked stands in that project's local rules text and nowhere else.";

function scratch() {
	return mkdtempSync(join(tmpdir(), "rules-target-"));
}

function toolOf(cwd, agentHome) {
	const deps = makeDeps(agentHome ? { cwd: () => cwd, agentHome: () => agentHome } : { cwd: () => cwd });
	return buildTools(deps, makeWorkState()).find((t) => t.name === "agent_rules");
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

test("the machine target reaches the machine rules text with no scope and no path", async () => {
	const root = scratch();
	const home = scratch();
	const res = await toolOf(root, home).execute("rt-1", { action: "write", target: "machine", rule: RULE });
	const path = join(home, "MACHINE_RULES.md");
	const text = body(res);
	assert(existsSync(path), "the machine target wrote no machine rules text at " + path + ": " + text);
	assert(readFileSync(path, "utf8").includes(RULE), "the rule is not in the machine rules text: " + path);
	assert.equal((res.details || {}).wrote, true, "the answer does not say a rule was written: " + text);
	rmSync(root, { recursive: true, force: true });
	rmSync(home, { recursive: true, force: true });
});

test("the user target reaches the reader's rules text with no scope", async () => {
	const root = scratch();
	const home = scratch();
	const res = await toolOf(root, home).execute("rt-2", { action: "write", target: "user", rule: RULE });
	const path = join(home, "RULES.md");
	const text = body(res);
	assert(/scope/.test(text) === false, "the user target still owes a scope the contract no longer has: " + text);
	assert(existsSync(path), "the user target wrote no reader rules text at " + path + ": " + text);
	assert(readFileSync(path, "utf8").includes(RULE), "the rule is not in the reader rules text: " + path);
	rmSync(root, { recursive: true, force: true });
	rmSync(home, { recursive: true, force: true });
});

test("the project target reaches the AGENTS.md of the working directory", async () => {
	const root = scratch();
	const res = await toolOf(root).execute("rt-3", { action: "write", target: "project", rule: RULE });
	const path = join(root, "AGENTS.md");
	const text = body(res);
	assert(existsSync(path), "the project target wrote no AGENTS.md at " + path + ": " + text);
	assert(readFileSync(path, "utf8").includes(RULE), "the rule is not in the project rules text: " + path);
	rmSync(root, { recursive: true, force: true });
});

test("the path names a project under a root that holds several, for the project target alone", async () => {
	const root = scratch();
	const pibot = join(root, "pibot");
	mkdirSync(pibot);
	writeFileSync(join(pibot, "package.json"), "{}\n");
	const res = await toolOf(root).execute("rt-4", { action: "write", target: "project", path: "pibot", rule: RULE });
	const path = join(pibot, "AGENTS.md");
	const text = body(res);
	assert(existsSync(path), "the path named pibot under the root and no AGENTS.md stands there: " + text);
	assert(readFileSync(path, "utf8").includes(RULE), "the rule is not in the named project's text: " + path);
	assert(!existsSync(join(root, "AGENTS.md")), "the write left the root's own AGENTS.md beside the named project's");
	rmSync(root, { recursive: true, force: true });
});

test("a path handed to the machine target is refused and says the path works for the local place alone", async () => {
	const root = scratch();
	const home = scratch();
	const res = await toolOf(root, home).execute("rt-5", { action: "write", target: "machine", path: "pibot", rule: RULE });
	const text = body(res);
	assert(/path/.test(text) && !existsSync(join(home, "MACHINE_RULES.md")), "a path aimed at the machine's place was accepted: " + text);
	assert.equal((res.details || {}).wrote, false, "the refusal says a rule was written: " + text);
	rmSync(root, { recursive: true, force: true });
	rmSync(home, { recursive: true, force: true });
});

test("a path naming no existing directory is refused and nothing is created for it", async () => {
	const root = scratch();
	const res = await toolOf(root).execute("rt-6", { action: "write", target: "project", path: "nowhere", rule: RULE });
	const text = body(res);
	assert(!existsSync(join(root, "nowhere")), "the refusal minted the directory the path named: " + text);
	assert.equal((res.details || {}).wrote, false, "the refusal says a rule was written: " + text);
	rmSync(root, { recursive: true, force: true });
});
