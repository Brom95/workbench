// Row 3.2 of the-standing-rules-come-from-a-file-the-extension-re-reads. Row 3.1 installed each extension of this
// machine as its own declared package with its own install record, and that exposed a widening: the reading that
// decides which tools are this repository's own took every install record under the agent home and every declared
// non-npm package, so another extension's unit directories were counted as this one's and named in the text every
// run is greeted with. The reader's word of 2026-11-27: the workbench is separated from what it produced, and the
// translator is not part of its kernel - so a by-product's units are not this repository's surface.
// Run: bun test units/workbench/surface-owns-its-own-units.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const UNIT_BYTES = "export default function unit(pi) {}\n";

function scratchMachine() {
	const agent = mkdtempSync(join(tmpdir(), "own-surface-agent-"));
	const checkout = mkdtempSync(join(tmpdir(), "own-surface-checkout-"));
	const ownPkg = join(agent, "packages", "pi-workbench");
	const otherPkg = join(agent, "packages", "other-extension");
	const ownDir = join(ownPkg, "units", "workbench");
	const otherDir = join(otherPkg, "units", "other");
	mkdirSync(ownDir, { recursive: true });
	mkdirSync(otherDir, { recursive: true });
	writeFileSync(join(ownPkg, "package.json"), JSON.stringify({ name: "pi-workbench", pi: { extensions: ["./units/workbench/index.ts"] } }) + "\n");
	writeFileSync(join(otherPkg, "package.json"), JSON.stringify({ name: "other-extension", pi: { extensions: ["./units/other/index.ts"] } }) + "\n");
	writeFileSync(join(ownDir, "index.ts"), UNIT_BYTES);
	writeFileSync(join(otherDir, "index.ts"), UNIT_BYTES);
	writeFileSync(join(ownPkg, ".installed-record"), join(ownDir, "index.ts") + "\tsource-own\t" + join(checkout, "units", "workbench", "index.ts") + "\n");
	writeFileSync(join(otherPkg, ".installed-record"), join(otherDir, "index.ts") + "\tsource-other\t" + join(agent, "..", "other-checkout", "units", "other", "index.ts") + "\n");
	const settings = join(agent, "settings.json");
	writeFileSync(settings, JSON.stringify({ packages: ["packages/pi-workbench", "packages/other-extension"] }) + "\n");
	return { agent: agent, checkout: checkout, ownPkg: ownPkg, otherPkg: otherPkg, ownDir: ownDir, otherDir: otherDir, settings: settings };
}

async function composed(m) {
	const handlers = {};
	const registered = [
		{ name: "own_tool", exposure: "deferred", sourceInfo: { path: join(m.ownDir, "index.ts") } },
		{ name: "other_tool", exposure: "deferred", sourceInfo: { path: join(m.otherDir, "index.ts") } },
		{ name: "codemode", exposure: "model-only", sourceInfo: { path: "builtin:codemode" } },
	];
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => registered,
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, makeDeps({
		log: () => {},
		cwd: () => m.agent,
		sourceRoot: () => m.checkout,
		surfaceRecords: () => [
			{ surface: "extensions", path: join(m.ownPkg, ".installed-record") },
			{ surface: "extensions", path: join(m.otherPkg, ".installed-record") },
		],
		readPackageDeclarations: () => ({ source: m.settings, entries: ["packages/pi-workbench", "packages/other-extension"], problem: null }),
	}));
	for (const handler of handlers.before_agent_start || []) {
		const out = await handler({ messageType: "user", prompt: "run 1" }, { cwd: m.agent });
		if (out && out.message && String(out.message.customType || "").indexOf("mode") >= 0) return String(out.message.content);
	}
	return "";
}

test("the surface a run is told about names only the units of the extension that composes it (3.2)", async () => {
	const m = scratchMachine();
	const text = await composed(m);
	// Row 2.1 of the-codemode-description-stands-in-the-rules-alone took the catalog paragraph and the mode sentence
	// out of the notice, and the length this guard used as its proxy for "a surface was handed" went down with them.
	// The use case stands on the two sentences the notice still carries: the state it measured and the stop time.
	assert(/finding call/.test(text) && /A step with no stop time is given/.test(text), "no composed surface text was handed to the run: " + text.slice(0, 300));
	assert(!text.includes(m.otherPkg), "the text every run is greeted with names another extension's package: " + text.split("\n").filter((l) => l.includes(m.otherPkg)).join(" | ").slice(0, 300));
});
