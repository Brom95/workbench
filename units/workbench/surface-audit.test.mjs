import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import activate, { collectSurfaceAuditSnapshot, renderSurfaceAuditPlan, surfaceAuditPlanOf } from "./index.ts";

const skill = (name, body = "", extra = "") => "---\nname: " + name + "\ndescription: test skill " + name + "\n" + extra + "---\n" + body;
const tool = (name, exposure = "active") => ({ name, exposure, source: "fixture", origin: "fixture:" + name, description: name, parameters: {} });
const skillRow = (name, file, body = "", enabled = true) => ({ name, file, description: name, body, source: "fixture", origin: file, enabled });

test("surface audit planner follows entry routes and names only real gaps", () => {
	const root = "/fixture";
	const skills = [
		skillRow("entry", root + "/skills/entry/SKILL.md", "Open skills/child/SKILL.md and use foreign_tool."),
		skillRow("child", root + "/skills/child/SKILL.md", "Open skills/grandchild/SKILL.md."),
		skillRow("grandchild", root + "/skills/grandchild/SKILL.md"),
		skillRow("commanded", root + "/skills/commanded/SKILL.md"),
		skillRow("leaf", root + "/skills/leaf/SKILL.md"),
	];
	const plan = surfaceAuditPlanOf({
		tools: [tool("known_tool"), tool("foreign_tool"), tool("orphan_tool"), tool("inactive_tool", "direct"), tool("deferred_tool", "deferred"), tool("codemode_tool", "codemode"), tool("hidden_tool", "hidden")],
		declaredTools: ["known_tool"],
		commands: [{ name: "skill:commanded", description: "command", source: "skill", path: root + "/skills/commanded/SKILL.md" }],
		skills,
		rulesTexts: [{ path: root + "/MACHINE_RULES.md", text: "- use the entry skill at /skills/entry/SKILL.md" }],
		catalogGroups: [{ work: "known work", tools: ["known_tool"], search: { nameTool: "find_tool", shapeTool: "grep" } }],
	});
	assert.equal(plan.complete, true);
	for (const name of ["entry", "child", "grandchild", "commanded"]) {
		assert.equal(plan.skills.find((row) => row.name === name).covered, true, name);
	}
	assert.equal(plan.skills.find((row) => row.name === "leaf").covered, false);
	assert.equal(plan.tools.find((row) => row.name === "known_tool").covered, true);
	assert.equal(plan.tools.find((row) => row.name === "foreign_tool").covered, true);
	assert.equal(plan.tools.find((row) => row.name === "orphan_tool").covered, false);
	assert.equal(plan.tools.find((row) => row.name === "orphan_tool").proposal.wrote, false);
	assert.equal(plan.tools.find((row) => row.name === "inactive_tool").state, "inactive");
	assert.equal(plan.tools.find((row) => row.name === "deferred_tool").state, "deferred");
	assert.equal(plan.tools.find((row) => row.name === "codemode_tool").state, "codemode");
	assert.equal(plan.tools.find((row) => row.name === "hidden_tool").state, "hidden");
	assert.equal(plan.tools.find((row) => row.name === "hidden_tool").proposal, null);
	const rendered = renderSurfaceAuditPlan(plan);
	assert.match(rendered, /tool orphan_tool/);
	assert.match(rendered, /skill leaf/);
	assert.match(rendered, /gap/);
	assert.match(rendered, /state inactive/);
	assert.match(rendered, /state deferred/);
	assert.match(rendered, /state codemode/);
});

test("surface audit planner carries ordinary and force scope without changing item facts", () => {
	const snapshot = {
		tools: [tool("covered_tool"), tool("orphan_tool"), tool("hidden_tool", "hidden")],
		declaredTools: ["covered_tool"],
		commands: [], skills: [skillRow("disabled", "/fixture/skills/disabled/SKILL.md", "", false)],
		shapeText: "tools.covered_tool({})",
	};
	const ordinary = surfaceAuditPlanOf(snapshot);
	const force = surfaceAuditPlanOf(snapshot, { scope: "all" });
	assert.equal(ordinary.scope, "uncovered");
	assert.equal(force.scope, "all");
	assert.deepEqual(force.tools.map((row) => [row.name, row.state, row.covered]), ordinary.tools.map((row) => [row.name, row.state, row.covered]));
	assert.deepEqual(force.skills.map((row) => [row.name, row.state, row.enabled]), ordinary.skills.map((row) => [row.name, row.state, row.enabled]));
	assert.equal(force.complete, ordinary.complete);
	assert.equal(force.tools.find((row) => row.name === "hidden_tool").state, "hidden");
	assert.equal(force.skills.find((row) => row.name === "disabled").state, "disabled");
});

test("force scope preserves an incomplete inventory as incomplete", () => {
	const plan = surfaceAuditPlanOf({ tools: null, commands: [], skills: [], declaredTools: [] }, { scope: "all" });
	assert.equal(plan.scope, "all");
	assert.equal(plan.complete, false);
	assert.ok(plan.problems.some((problem) => problem.source === "pi.getAllTools"));
});

test("surface audit planner refuses to call an incomplete inventory complete", () => {
	const plan = surfaceAuditPlanOf({ tools: null, commands: [], skills: [] });
	assert.equal(plan.complete, false);
	assert.ok(plan.problems.some((problem) => problem.source === "pi.getAllTools"));
});

test("surface audit planner reports duplicate skill provenance instead of choosing a winner", () => {
	const plan = surfaceAuditPlanOf({
		tools: [], commands: [],
		skills: [skillRow("same", "/one/same/SKILL.md"), skillRow("same", "/two/same/SKILL.md")],
	});
	assert.equal(plan.complete, false);
	assert.ok(plan.collisions.some((collision) => collision.kind === "skill-name"));
});

test("surface audit planner reports duplicate tool provenance and unavailable active inventory", () => {
	const duplicate = surfaceAuditPlanOf({
		tools: [
			{ ...tool("same_tool"), source: "one", origin: "/one/tool.ts" },
			{ ...tool("same_tool"), source: "two", origin: "/two/tool.ts" },
		], declaredTools: [], commands: [], skills: [],
	});
	assert.ok(duplicate.collisions.some((collision) => collision.kind === "tool-name"));
	assert.equal(duplicate.complete, false);
	const incomplete = surfaceAuditPlanOf({ tools: [], commands: [], skills: [], declaredTools: null });
	assert.equal(incomplete.complete, false);
	assert.ok(incomplete.problems.some((problem) => problem.source === "pi.getActiveTools"));
});

test("surface audit collector keeps the tool inventory when active inventory fails", async () => {
	const root = mkdtempSync(join(tmpdir(), "surface-audit-active-"));
	try {
		const home = join(root, "home");
		const cwd = join(root, "project");
		const source = join(root, "source");
		mkdirSync(home, { recursive: true });
		mkdirSync(cwd, { recursive: true });
		mkdirSync(source, { recursive: true });
		const deps = {
			agentHome: () => home, cwd: () => cwd, sourceRoot: () => source, homeDir: () => home,
			readFile: (path) => readFileSync(path, "utf8"), sessionToolInventory: () => null,
		};
		const snapshot = await collectSurfaceAuditSnapshot(deps, {
			getAllTools: () => [tool("known_tool", "direct")],
			getActiveTools: () => { throw new Error("active inventory unavailable"); },
			getCommands: () => [],
		});
		assert.equal(snapshot.tools.length, 1);
		assert.equal(snapshot.declaredTools, null);
		assert.ok(snapshot.problems.some((problem) => problem.source === "pi.getActiveTools"));
		assert.equal(surfaceAuditPlanOf(snapshot).complete, false);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

function writeSkill(file, name, body = "") {
	mkdirSync(join(file, ".."), { recursive: true });
	writeFileSync(file, skill(name, body));
}

test("surface audit collector reads standard roots, standalone files and declared packages", async () => {
	const root = mkdtempSync(join(tmpdir(), "surface-audit-"));
	try {
		const home = join(root, "home");
		const cwd = join(root, "project");
		const source = join(root, "source");
		mkdirSync(home, { recursive: true });
		mkdirSync(cwd, { recursive: true });
		mkdirSync(source, { recursive: true });
		writeSkill(join(home, ".agents", "skills", "home", "SKILL.md"), "home");
		writeSkill(join(cwd, ".pi", "skills", "project", "SKILL.md"), "project");
		writeSkill(join(source, "skills", "source", "SKILL.md"), "source");
		mkdirSync(join(cwd, ".pi", "skills"), { recursive: true });
		writeFileSync(join(cwd, ".pi", "skills", "standalone.md"), skill("standalone"));
		const local = join(home, "local-package");
		mkdirSync(local, { recursive: true });
		writeFileSync(join(local, "package.json"), JSON.stringify({ pi: { skills: ["./resources/skills"] } }));
		writeSkill(join(local, "resources", "skills", "manifest", "SKILL.md"), "manifest");
		const npm = join(home, "npm", "node_modules", "@scope", "pkg");
		writeSkill(join(npm, "skills", "npm-skill", "SKILL.md"), "npm-skill");
		writeFileSync(join(home, "settings.json"), JSON.stringify({ packages: ["./local-package", "npm:@scope/pkg@1.0.0"] }));
		writeFileSync(join(home, "RULES.md"), "- use project at /skills/project/SKILL.md\n");
		const deps = {
			agentHome: () => home, cwd: () => cwd, sourceRoot: () => source, homeDir: () => home,
			readFile: (path) => readFileSync(path, "utf8"), sessionToolInventory: () => null,
		};
		const host = {
			getAllTools: () => [tool("known_tool")], getActiveTools: () => ["known_tool"],
			getCommands: () => [{ name: "skill:manifest", description: "manifest", source: "skill", sourceInfo: { path: join(local, "resources", "skills", "manifest", "SKILL.md") } }],
		};
		const snapshot = await collectSurfaceAuditSnapshot(deps, host);
		const names = snapshot.skills.map((row) => row.name);
		for (const name of ["home", "project", "source", "standalone", "manifest", "npm-skill"]) assert.ok(names.includes(name), name);
		assert.equal(snapshot.skills.find((row) => row.name === "manifest").source, "package");
		assert.equal(snapshot.tools[0].name, "known_tool");
		const plan = surfaceAuditPlanOf(snapshot);
		assert.equal(plan.skills.find((row) => row.name === "manifest").covered, true);
		assert.equal(plan.skills.find((row) => row.name === "project").covered, true);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("surface audit collector keeps filtered package skills visible but disabled", async () => {
	const root = mkdtempSync(join(tmpdir(), "surface-audit-filter-"));
	try {
		const home = join(root, "home");
		const cwd = join(root, "project");
		const source = join(root, "source");
		const pkg = join(home, "pkg");
		mkdirSync(pkg, { recursive: true });
		mkdirSync(cwd, { recursive: true });
		mkdirSync(source, { recursive: true });
		writeFileSync(join(pkg, "package.json"), JSON.stringify({ pi: { skills: ["./skills"] } }));
		writeSkill(join(pkg, "skills", "enabled", "SKILL.md"), "enabled");
		writeSkill(join(pkg, "skills", "disabled", "SKILL.md"), "disabled");
		writeFileSync(join(home, "settings.json"), JSON.stringify({ packages: [{ source: "./pkg", skills: ["!skills/disabled"] }] }));
		const deps = {
			agentHome: () => home, cwd: () => cwd, sourceRoot: () => source, homeDir: () => home,
			readFile: (path) => readFileSync(path, "utf8"), sessionToolInventory: () => null,
		};
		const snapshot = await collectSurfaceAuditSnapshot(deps, { getAllTools: () => [], getActiveTools: () => [], getCommands: () => [] });
		assert.equal(snapshot.skills.find((row) => row.name === "enabled").enabled, true);
		assert.equal(snapshot.skills.find((row) => row.name === "disabled").enabled, false);
		const plan = surfaceAuditPlanOf(snapshot);
		const disabled = plan.skills.find((row) => row.name === "disabled");
		assert.equal(disabled.state, "disabled");
		assert.equal(disabled.proposal, null);
		assert.equal(disabled.analysis, null);
		const forced = surfaceAuditPlanOf(snapshot, { scope: "all" });
		const forcedDisabled = forced.skills.find((row) => row.name === "disabled");
		assert.equal(forcedDisabled.proposal, null);
		assert.equal(forcedDisabled.analysis.graph.action, "stand");
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("workbench_audit is registered and its handler only reads", async () => {
	const root = mkdtempSync(join(tmpdir(), "surface-audit-command-"));
	try {
		const home = join(root, "home");
		const cwd = join(root, "project");
		const source = join(root, "source");
		mkdirSync(home, { recursive: true });
		mkdirSync(cwd, { recursive: true });
		mkdirSync(source, { recursive: true });
		const rulesPath = join(home, "RULES.md");
		writeFileSync(rulesPath, "reader rules must remain unchanged\n");
		const rulesBefore = readFileSync(rulesPath, "utf8");
		const commands = {};
		const pi = {
			registerTool: () => undefined, on: () => undefined,
			registerCommand: (name, definition) => { commands[name] = definition; },
			getAllTools: () => [], getActiveTools: () => [], getCommands: () => [],
		};
		activate(pi, {
			runCli: async () => ({ code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }),
			cwd: () => cwd, stateFile: join(root, "state.json"), agentHome: () => home,
			homeDir: () => home, sourceRoot: () => source,
		});
		assert.ok(commands.workbench_init);
		assert.ok(commands.workbench_audit);
		assert.match(commands.workbench_audit.description, /grep/);
		assert.match(commands.workbench_audit.description, /find/);
		const initResult = await commands.workbench_init.handler({}, {});
		assert.match(initResult.text, /workbench audit/);
		assert.equal(initResult.audit.tools, 0);
		const notifications = [];
		const result = await commands.workbench_audit.handler({}, { ui: { notify: (text, level) => notifications.push({ text, level }) } });
		assert.match(result.text, /workbench audit/);
		assert.equal(result.audit.tools, 0);
		assert.equal(notifications.length, 1);
		assert.equal(result.audit.scope, "uncovered");
		const forceNotifications = [];
		const forceResult = await commands.workbench_audit.handler("force", { ui: { notify: (text, level) => forceNotifications.push({ text, level }) } });
		assert.equal(forceResult.audit.scope, "all");
		assert.match(forceResult.text, /workbench audit force/);
		assert.equal(forceNotifications.length, 1);
		assert.equal(readFileSync(rulesPath, "utf8"), rulesBefore);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
