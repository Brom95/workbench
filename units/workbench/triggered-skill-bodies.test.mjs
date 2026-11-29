// Rows 1.1 and 1.3 of a-skill-is-carried-when-its-trigger-holds: when a trigger the kernel computes holds,
// the skill that declared it is carried into the run as body text with the trigger named; when no trigger
// holds nothing is carried; and a skill that names a trigger outside the closed list is refused at load,
// with the accepted names said out loud.
//   bun test units/workbench/triggered-skill-bodies.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";
const BODY = "# Planted body\n\nThe body text a run should be handed when the situation holds.";

function skill(dir, name, triggers) {
	const where = join(dir, "skills", name);
	mkdirSync(where, { recursive: true });
	const front = ["---", "name: " + name, "description: A planted skill used by the trigger rows.", triggers === null ? "" : "triggers: " + triggers, "---"].filter((line) => line !== "").join("\n");
	writeFileSync(join(where, "SKILL.md"), front + "\n\n" + BODY + "\n");
	return where;
}

function change(root, name) {
	mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), "# Tasks\n\n## 1. A group\n\n- [ ] 1.1 A row\n  Verify: a test names what fails\n");
	return root;
}

function host(options) {
	const o = options || {};
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "triggered-skill-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "triggered-skill-home-"));
	const cwd = o.cwd || mkdtempSync(join(tmpdir(), "triggered-skill-cwd-"));
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const deps = makeDeps({
		cwd: () => cwd,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		watchHome: () => ({ close: () => undefined }),
	});
	activate(pi, deps);
	const fire = async (name, event, ctx) => {
		const out = [];
		for (const h of handlers[name] || []) out.push(await h(event || {}, ctx || { cwd }));
		return out;
	};
	return { agentHome, cwd, deps, fire, logs };
}

async function runStart(f) {
	const sections = { skills: "- planted-skill: A planted skill used by the trigger rows." };
	await f.fire("before_agent_start", { systemPromptOptions: { sections } }, { cwd: f.cwd });
	return String(sections.skills || "");
}

test("a skill whose trigger holds is carried as body text with the trigger named (1.1)", async () => {
	const cwd = change(mkdtempSync(join(tmpdir(), "triggered-change-")), "the-triggered-change");
	const f = host({ cwd });
	skill(f.agentHome, "planted-skill", "change-open");
	const carried = await runStart(f);
	assert(carried.indexOf("Planted body") !== -1, "the body of the skill whose trigger held was not carried: " + carried.slice(0, 400));
	assert(carried.indexOf("change-open") !== -1, "the carried body does not name the trigger that put it there: " + carried.slice(0, 400));
});

test("where no trigger holds, no body is carried (1.1)", async () => {
	const f = host();
	skill(f.agentHome, "planted-skill", "change-open");
	const carried = await runStart(f);
	assert(carried.indexOf("Planted body") === -1, "a body was carried where its trigger does not hold: " + carried.slice(0, 400));
});

test("a skill naming a trigger outside the closed list is refused at load, naming the list (1.3)", async () => {
	const cwd = change(mkdtempSync(join(tmpdir(), "triggered-change-")), "the-other-change");
	const f = host({ cwd });
	skill(f.agentHome, "planted-skill", "change-open, whenever-it-feels-right");
	const carried = await runStart(f);
	assert(carried.indexOf("Planted body") === -1, "a skill with an unknown trigger was carried anyway: " + carried.slice(0, 400));
	assert(/whenever-it-feels-right/.test(carried), "the refusal does not name the trigger it could not read: " + carried.slice(0, 500));
	assert(/change-open/.test(carried) && /draft-due/.test(carried), "the refusal does not name the triggers the machine accepts: " + carried.slice(0, 600));
});
