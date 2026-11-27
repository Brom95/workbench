// Row 3.1 of each-extension-stands-in-its-own-repository: the composition that tells a run which tools belong
// to the units of this repository must read the units the harness DECLARES, not only the directories one
// installer's record names. pi-workbench and pi-translator stand in their own repositories and are declared with
// pi install, so they leave no install record - and a reading built from records alone counts the tools of the
// unit that composes the message and calls the rest somebody else's.
// Row 3.2 of the-standing-rules-come-from-a-file-the-extension-re-reads narrowed what the paragraph above
// describes, on the reader's word of 2026-11-27 that the workbench is separated from everything it produced: a
// declared package joins this repository's units only when the extension that composes the reading stands in it, so
// the bridge unit and the translator unit are named as another extension's and their tools are counted as foreign.
// Run: bun test units/workbench/surface-declared-units.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps } from "./index.ts";

const MANIFEST_BRIDGE = JSON.stringify({ name: "bridge-package", pi: { extensions: ["./units/pibot-integration/index.ts"] } }, null, 2);
const MANIFEST_WORKBENCH = JSON.stringify({ name: "pi-workbench", pi: { extensions: ["./units/workbench/index.ts"] } }, null, 2);
const MANIFEST_TRANSLATOR = JSON.stringify({ name: "pi-translator", pi: { extensions: ["./units/translator/index.ts"] } }, null, 2);

// A scratch machine whose listing names three packages: the bridge package an installer wrote (with its record),
// and two separated repositories declared as paths. Each carries its unit's entry point and a package.json that
// names it, which is what a declared unit is.
function machine() {
	const agent = mkdtempSync(join(tmpdir(), "declared-units-agent-"));
	const repos = mkdtempSync(join(tmpdir(), "declared-units-repos-"));
	const bridgeUnit = join(agent, "packages", "bridge-package", "units", "pibot-integration");
	const workUnit = join(repos, "pi-workbench", "units", "workbench");
	const translUnit = join(repos, "pi-translator", "units", "translator");
	mkdirSync(bridgeUnit, { recursive: true });
	mkdirSync(workUnit, { recursive: true });
	mkdirSync(translUnit, { recursive: true });
	writeFileSync(join(bridgeUnit, "index.ts"), "export default function r(pi) { pi.registerTool({ name: \"ask_user_question\" }); }\n");
	writeFileSync(join(workUnit, "index.ts"), "export default function r(pi) { pi.registerTool({ name: \"openspec_read\" }); }\n");
	writeFileSync(join(translUnit, "index.ts"), "export default function r(pi) { pi.registerTool({ name: \"translation\" }); }\n");
	writeFileSync(join(agent, "packages", "bridge-package", "package.json"), MANIFEST_BRIDGE);
	writeFileSync(join(repos, "pi-workbench", "package.json"), MANIFEST_WORKBENCH);
	writeFileSync(join(repos, "pi-translator", "package.json"), MANIFEST_TRANSLATOR);
	const record = join(agent, "packages", "bridge-package", ".installed-record");
	writeFileSync(record, join(bridgeUnit, "index.ts") + "\t0000000000000000000000000000000000000000000000000000000000000000\t/media/x/pibot/tools/agent-extensions/pibot-integration.ts\n");
	const settings = join(agent, "settings.json");
	writeFileSync(settings, JSON.stringify({ packages: ["packages/bridge-package", repos + "/pi-workbench", repos + "/pi-translator"] }, null, 2));
	return { agent, repos, bridgeUnit, workUnit, translUnit, record, settings };
}

async function counts(deps) {
	const tool = buildTools(makeDeps(deps)).find((t) => t.name === "agent_files");
	assert.ok(tool, "the surface tool is registered");
	const res = await tool.execute("c1", { action: "counts" });
	return { body: res.content.map((c) => c.text).join(""), details: res.details };
}

test("the counts read the declared package the composing extension stands in and name the rest as another extension's (3.1, 3.2)", async () => {
	const m = machine();
	const a = await counts({
		sourceRoot: () => join(m.repos, "pi-workbench"),
		surfaceRecords: () => [{ surface: "extension files", path: m.record }],
		readPackageDeclarations: () => ({ source: m.settings, entries: ["packages/bridge-package", m.repos + "/pi-workbench", m.repos + "/pi-translator"], problem: null }),
		sessionToolInventory: () => ({
			registered: [
				{ name: "ask_user_question", exposure: "declared", source: join(m.bridgeUnit, "index.ts") },
				{ name: "openspec_read", exposure: "deferred", source: join(m.workUnit, "index.ts") },
				{ name: "translation", exposure: "declared", source: join(m.translUnit, "index.ts") },
			],
			declared: ["ask_user_question", "translation"],
		}),
	});

	assert.match(a.body, /this extension registered 1 tool/, "the composition counted " + a.details.registered + " tools: " + a.body.slice(0, 400));
	assert.ok(a.body.includes(m.workUnit), "the answer does not name the unit directory it counted tools under: " + m.workUnit + " in " + a.body.slice(0, 400));
	for (const dir of [m.bridgeUnit, m.translUnit]) {
		assert.ok(!a.body.includes(dir), "another extension's unit directory was counted as this repository's own: " + dir + " in " + a.body.slice(0, 400));
	}
	assert.equal(a.details.registered, 1, "a tool of a package this extension does not stand in was counted as its own: " + a.body.slice(0, 400));
	assert.equal(a.details.hidden.length, 1, "the deferred tool of this extension's own unit is not named as hidden: " + JSON.stringify(a.details.hidden));
});

// Somebody else's package is declared on the same machine and carries its own manifest with extension entry
// points. Its tools are counted for what they are - another extension's - not swept into this repository's
// surface because a manifest named a directory.
test("a declared npm package names no unit of this repository (3.1)", async () => {
	const m = machine();
	const lensDir = join(m.agent, "npm", "node_modules", "pi-lens", "dist");
	mkdirSync(lensDir, { recursive: true });
	writeFileSync(join(m.agent, "npm", "node_modules", "pi-lens", "package.json"), JSON.stringify({ name: "pi-lens", pi: { extensions: ["./dist/index.ts"] } }, null, 2));
	const a = await counts({
		sourceRoot: () => join(m.repos, "pi-workbench"),
		surfaceRecords: () => [{ surface: "extension files", path: m.record }],
		readPackageDeclarations: () => ({ source: m.settings, entries: ["packages/bridge-package", m.repos + "/pi-workbench", m.repos + "/pi-translator", "npm:pi-lens"], problem: null }),
		sessionToolInventory: () => ({
			registered: [
				{ name: "ask_user_question", exposure: "declared", source: join(m.bridgeUnit, "index.ts") },
				{ name: "openspec_read", exposure: "deferred", source: join(m.workUnit, "index.ts") },
				{ name: "translation", exposure: "declared", source: join(m.translUnit, "index.ts") },
				{ name: "ast_grep_search", exposure: "declared", source: join(lensDir, "index.ts") },
			],
			declared: ["ask_user_question", "translation", "ast_grep_search"],
		}),
	});
	assert.equal(a.details.registered, 1, "a tool of an npm package joined this repository's count: " + a.body.slice(0, 400));
});

test("a declared package that is not a unit of this repository brings no tool into the count (3.1, 3.2)", async () => {
	const m = machine();
	const a = await counts({
		sourceRoot: () => join(m.repos, "pi-workbench"),
		surfaceRecords: () => [{ surface: "extension files", path: m.record }],
		readPackageDeclarations: () => ({ source: m.settings, entries: ["packages/bridge-package", m.repos + "/pi-workbench", m.repos + "/pi-translator"], problem: null }),
		sessionToolInventory: () => ({
			registered: [
				{ name: "ask_user_question", exposure: "declared", source: join(m.bridgeUnit, "index.ts") },
				{ name: "vcc_recall", exposure: "declared", source: m.agent + "/npm/node_modules/@sting8k/pi-vcc/dist/index.js" },
			],
			declared: ["ask_user_question", "vcc_recall"],
		}),
	});
	assert.equal(a.details.registered, 0, "a tool of a package this extension does not stand in was swept into its count: " + a.body.slice(0, 400));
});
