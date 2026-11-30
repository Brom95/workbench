// Row 1.4 of the-doors-write-whole-refuse-unknown-ground-and-stop-in-time: the stop time the machine gives a step
// that names none, and the answer a step that reached it receives, are named in the text a run is handed at its
// start. Written red first at the commit this change's code started from.
//
// Run: bun test units/workbench/step-bound-is-named.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, default as activate } from "./index.ts";
import { DEFAULT_SHELL_BOUND_SECONDS } from "./kernel.js";

function host(boundSeconds) {
	const dir = mkdtempSync(join(tmpdir(), "step-bound-"));
	const deps = makeDeps({ cwd: () => dir, stateFile: join(dir, "state.json"), log: () => {}, shellBoundSeconds: boundSeconds });
	const handlers = {};
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { handlers[name] = handlers[name] || []; handlers[name].push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, deps);
	return { deps: deps, dir: dir, handlers: handlers };
}

async function handedText(h) {
	const said = buildTools(h.deps)
		.map((tool) => [tool.description, tool.promptSnippet, ...(tool.promptGuidelines || [])].filter(Boolean).join(" | "))
		.join("\n");
	for (const handler of h.handlers["before_agent_start"] || []) {
		const out = await handler({ messageType: "user", prompt: "run 1" }, { cwd: h.dir });
		if (out && out.message && String(out.message.customType || "").indexOf("mode") >= 0) return said + "\n" + String(out.message.content);
	}
	return said;
}

test("the text handed to a run names the stop time the machine gives a step (1.4)", async () => {
	const h = host(DEFAULT_SHELL_BOUND_SECONDS);
	const text = await handedText(h);
	const setting = String(h.deps.shellBoundSeconds);
	assert.ok(text.includes(setting), "the composed text does not carry the bound the machine applies (" + setting + " s): " + text.slice(0, 400));
	assert.match(text, /cut|stopped|bound/i, "the text says what a step that reached the bound answers as: " + text.slice(0, 400));
});

test("a step known to outlive the bound is sent to a background run rather than given a bigger bound (1.4)", async () => {
	const h = host(30);
	const text = await handedText(h);
	assert.ok(text.includes("30"), "the bound named in the text is the one the setting holds: " + text.slice(0, 300));
	assert.match(text, /background/i, "the text names the background run as the shape for a step longer than the bound: " + text.slice(0, 400));
});
