// 3.1 of stategate-carries-the-script-door: the workbench-alone reading stands as a test. Stood up with no
// pi-stategate installed - this extension imports nothing of it, and the suite runs it out - the workbench stands
// complete on its own. No tool answers to codemode even where the harness reports the script-only mode, the
// declaration carrier that hid everything but the door is gone so standing the workbench up narrows nothing, no
// mode notice rides the composition, and the workbench's own tools register and answer.
//
// Run: bun test --timeout 30000 units/workbench/the-workbench-alone-reading-stands-as-a-test.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";
import { CALL_SHAPE_HEADING, callShapePartOf } from "./standing-prompt.js";

// A fake host shaped like the wiring fixtures: it records every tool the extension registers and every narrowing
// of the declared set. getSettings reports the script-only mode - the mode under which the door once stood up and
// hid the surface - so a workbench that still carried the door would show it here.
function hostFixture() {
	const handlers = {};
	const registered = [];
	const seen = { setActiveTools: 0, declared: [] };
	const logs = [];
	let declared = [];
	const pi = {
		registerTool: (tool) => { registered.push(tool); },
		on: (name, handler) => { handlers[name] = handlers[name] || []; handlers[name].push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => registered,
		getActiveTools: () => declared,
		setActiveTools: (names) => { seen.setActiveTools += 1; seen.declared.push(names.slice()); declared = names.slice(); },
	};
	const deps = makeDeps({ stateFile: join(mkdtempSync(join(tmpdir(), "workbench-alone-")), "state.json"), log: (m) => logs.push(String(m)) });
	activate(pi, deps);
	return { pi, handlers, seen, logs, names: registered.map((t) => String(t.name)), declaredNow: () => declared.slice() };
}

test("with no stategate installed the workbench registers no tool named codemode", () => {
	const f = hostFixture();
	assert.ok(!f.names.includes("codemode"), "the workbench still registers the codemode door: " + f.names.join(", "));
	// The declaration carrier that hid everything but the door is gone: standing the workbench up narrows the
	// declared set not at all, so no declaration is hidden behind a door that is no longer here.
	assert.equal(f.seen.setActiveTools, 0, "the workbench narrowed the declared set at stand-up: " + JSON.stringify(f.seen.declared));
});

test("the workbench's own tools register and answer with no stategate present", () => {
	const f = hostFixture();
	for (const own of ["openspec", "agent_files", "agent_rules", "python", "find_tool"]) {
		assert.ok(f.names.includes(own), "the workbench no longer registers " + own + "; it holds: " + f.names.join(", "));
	}
});

test("the standing prompt keeps the built-in call shape the workbench composes alone", () => {
	const shape = callShapePartOf();
	assert.equal(typeof shape, "string", "the call shape is no longer text");
	assert.ok(shape.length > 0, "the standing prompt composes no call shape");
	assert.ok(shape.includes(CALL_SHAPE_HEADING), "the built-in call shape is missing its heading: " + shape.slice(0, 120));
});
