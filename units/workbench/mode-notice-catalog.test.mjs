// Row 3.1 of rules-carry-routes-and-machine-rules-stand-alone: the run-start message composes no catalog of tools.
// The reader's word of 2026-12-01 - «Тесты режь без сомнений, их слишком много и, как мне кажется, они по большей
// части бесполезны» - took out the eleven cases that guarded the catalog lines themselves. What stands here guards
// the mode line, the surface counts read from the installers' record, the way a script finds a tool, and the absence
// of the catalog.
//   bun test --timeout 30000 units/workbench/mode-notice-catalog.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "index.ts");
const FOREIGN_DIR = join(tmpdir(), "pi-lens-fixture");
const TOOLS = [
	"agent_files", "openspec_change", "openspec_installed", "openspec_update", "openspec_project",
	"openspec_read", "openspec_close", "openspec_work", "openspec_write", "python", "restart_host",
	"journal",
];

function hostFixture(mode, extraTools, foreign, installedDir, placedTools, activeForeign) {
	const handlers = {};
	let declared = ["codemode", "tool_search"];
	const registered = TOOLS.concat(installedDir ? [] : (extraTools || [])).map((name) => ({ name, exposure: "deferred", sourceInfo: { path: SRC } })).concat([
		{ name: "codemode", exposure: "model-only", sourceInfo: { path: "builtin:codemode" } },
		{ name: "tool_search", exposure: "direct", sourceInfo: { path: "builtin:tool-search" } },
	]);
	for (const name of foreign || []) {
		registered.push({ name, exposure: "deferred", sourceInfo: { path: join(FOREIGN_DIR, "index.ts") } });
	}
	if (installedDir) {
		for (const name of extraTools || []) {
			registered.push({ name, exposure: "deferred", sourceInfo: { path: join(installedDir, "pibot-integration.ts") } });
		}
	}
	for (const name of activeForeign || []) {
		registered.push({ name, exposure: "direct", sourceInfo: { path: join(FOREIGN_DIR, "index.ts") } });
		declared.push(name);
	}
	for (const d of placedTools || []) {
		registered.push({ name: d.name, exposure: "deferred", sourceInfo: { path: join(d.dir, "index.ts") } });
	}
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => (mode === null ? undefined : { codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => declared,
		setActiveTools: (names) => { declared = names.slice(); },
	};
	return { pi, handlers, outside: mkdtempSync(join(tmpdir(), "no-openspec-root-")) };
}

async function modeMessage(f, overrides) {
	activate(f.pi, makeDeps(Object.assign({ log: () => {} }, overrides || {})));
	for (const handler of f.handlers.before_agent_start || []) {
		const out = await handler({ messageType: "user", prompt: "run 1" }, { cwd: f.outside });
		if (out && out.message && String(out.message.customType || "").indexOf("mode") >= 0) return String(out.message.content);
	}
	return null;
}

const linesOf = (text) => String(text).split("\n");

test("the run-start message composes no catalog of tools", async () => {
	const content = await modeMessage(hostFixture("only"));
	assert.ok(content, "no mode message was handed to a script-only run");
	const catalogLines = linesOf(content).filter((line) => / - replaces /.test(line));
	const tagTail = linesOf(content).filter((line) => /no tag covers/.test(line));
	console.log("mode message composed: " + content.length + " characters, catalog lines " + catalogLines.length + ", tag tail " + tagTail.length);
	assert.deepEqual(catalogLines, [], "the run-start message still composes a catalog line per tool: " + JSON.stringify(catalogLines.map((line) => line.slice(0, 70))));
	assert.deepEqual(tagTail, [], "the message still prints the tail of names no catalog tag covers: " + JSON.stringify(tagTail.map((line) => line.slice(0, 70))));
});

// Row 2.1 of the-codemode-description-stands-in-the-rules-alone re-cut this guard: the mode sentence, the
// last-resort sentence and the cheap-first route line left the notice with the tool catalog, on the reader's word of
// 2026-12-02. Where a run reaches a tool is stated in the machine rules text and in the script door's own
// declaration; what only the process can state is which state of the finding call it measured and the stop time.
test("the notice names the finding-call state and the stop time and carries none of the retired sentences", async () => {
	const content = await modeMessage(hostFixture("only"));
	assert.ok(content, "no mode message was handed to a script-only run");
	assert(/finding call tool_search was withdrawn from this session/.test(content), "the notice states no state of the model-side finding call: " + content.slice(0, 300));
	assert(/A step with no stop time is given/.test(content), "the notice names no stop time a step without one is given: " + content.slice(0, 400));
	for (const retired of ['codemode.mode "only"', "shell is the last resort", "searchTools", "ALL_TOOLS", "describeTool"]) {
		assert(!content.includes(retired), "the notice still carries the retired sentence naming " + retired + ": " + content.slice(0, 400));
	}
});

test("the mode message stays under the bound the cut message composes", async () => {
	const content = await modeMessage(hostFixture("only"));
	assert.ok(content, "no mode message was handed to a script-only run");
	// The bound is the figure this fixture composes today - 1908 characters measured here on 2026-12-01, after row 3.4
	// named find_tool as the cheap call in the route line - where the same fixture composed 1786 right after the catalog
	// was cut and 3807 before the cut, against the old bound of 3900. The bound moves 1900 -> 2050 with 142 characters
	// of headroom named rather than left open.
	assert(content.length < 2050, "the mode message composed " + content.length + " characters where the cut message is bound at 2050 (1908 measured 2026-12-01)");
});
