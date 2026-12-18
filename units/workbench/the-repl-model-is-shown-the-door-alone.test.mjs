// Row 1.3 of the-repl-door-is-wired-and-the-run-reaches-it: under mode repl the model is shown the door alone -
// the declarations of the direct surface leave the model's request, and the tools stay reachable through the
// door's nested calls. Design decision 6 stands on the reader's tap of 2026-12-18, which answers yes to hiding
// every declaration but the door's; his words stand in the change's own record under openspec/changes/, the one
// place this repository keeps the reader's language as he wrote it (row 1.1 of the-repositories-hold-no-russian-
// except-data-under-test).
//
// The mechanism stands in the declaration carrier: its prepareLoadout hides every declaration but codemode's, and
// a hook that hides a declaration leaves the tool active and callable through the script door. Under repl codemode
// is the REPL door. These measure a repl session's loadout carries the door's declaration alone, that nothing
// escapes the hiding, and that a hidden tool stays reachable through the door's nested calls.
import test from "node:test";
import assert from "node:assert/strict";
import { makeDeps, default as activate } from "./index.ts";
import { makeReplToolBridge } from "./repl/repl-tool-bridge.js";

function hostFixture(mode) {
	const registered = [];
	const pi = {
		registerTool: (tool) => { registered.push(tool); },
		on: () => undefined,
		getSettings: () => (mode === null ? undefined : { codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => registered.map((tool) => tool.name),
		setActiveTools: () => undefined,
	};
	return { pi, registered };
}

// Stands a repl session up and reads its loadout the way pi does: every registered tool declares itself, and the
// carrier of the loadout decision answers which declarations leave the request.
function replLoadout() {
	const f = hostFixture("repl");
	activate(f.pi, makeDeps({ log: () => {} }));
	const names = f.registered.map((tool) => tool.name);
	const carrier = f.registered.find((tool) => tool.name === "prompt_surface");
	const declared = f.registered.map((tool) => ({ name: tool.name }));
	const answer = carrier ? carrier.prepareLoadout({ declared, callable: [], registered: declared }) : null;
	return { names, carrier, hidden: (answer && answer.hiddenDeclarations) || [] };
}

test("under repl the model is shown the door alone: every declaration but the door's leaves the request", () => {
	const { names, carrier, hidden } = replLoadout();
	// The door stands under repl, and the carrier of the loadout decision stands with it.
	assert.ok(names.includes("codemode"), "no codemode door stands registered under repl - there is no door to show: " + JSON.stringify(names));
	assert.ok(carrier && typeof carrier.prepareLoadout === "function", "no declaration carrier with a prepareLoadout hook stands registered under repl: " + JSON.stringify(names));
	// The door's declaration alone stays in the request.
	assert.ok(!hidden.includes("codemode"), "the carrier hid the door's own declaration - a repl session is shown no door at all");
	// Every other declaration leaves the request; nothing escapes the hiding.
	const escaped = names.filter((name) => name !== "codemode" && !hidden.includes(name));
	assert.deepEqual(escaped, [], "declarations escape the hiding under repl - the model is shown more than the door: " + JSON.stringify(escaped));
	assert.ok(hidden.length > 0, "the carrier hid nothing - the measurement proves nothing about the direct surface");
});

test("a tool hidden under repl stays reachable through the door's nested calls", () => {
	const f = hostFixture("repl");
	activate(f.pi, makeDeps({ log: () => {} }));
	const { names, hidden } = replLoadout();
	// A hidden tool leaves the request but stays registered - the set the door's nested calls run against.
	for (const name of hidden) {
		assert.ok(names.includes(name), "a hidden tool left the registered set, so the door can no longer reach it: " + name);
	}
	// The bridge the door builds from the session's inventory exposes the hidden tools, so a nested call runs one.
	const bridge = makeReplToolBridge({
		toolCallId: "probe",
		ctx: { executeTool: () => Promise.resolve({ result: { content: [] } }) },
		deps: { sessionToolInventory: () => ({ registered: f.registered }) },
		signal: undefined,
		calls: [],
		onUpdate: undefined,
	});
	const probe = hidden.filter((name) => name !== "prompt_surface");
	assert.ok(probe.length > 0, "no hidden tool to probe the door's reach with");
	for (const name of probe) {
		assert.ok(bridge.getToolCaller(name), "a hidden tool is not reachable through the door - the bridge does not expose it: " + name);
	}
});
