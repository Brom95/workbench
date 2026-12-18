// Row 4.1 of the-repl-door-is-wired-and-the-run-reaches-it: the door's description is composed from the standing
// text's repl variant and names the call shape, the memory bound, the timeout and the split between the direct
// surface and the guarded doors.
//
// Red first: the door carried a static description that named a memory bound and a timeout but neither their
// values (512 MiB, 300 s) nor the guarded split, so reading the bound out of the description failed while the
// description was unwired. Green: the description is the standing text's repl variant, which names each of them.
import test from "node:test";
import assert from "node:assert/strict";
import { makeDeps, default as activate } from "./index.ts";

function hostFixture(mode) {
	const registered = [];
	const pi = {
		registerTool: (tool) => { registered.push(tool); },
		on: () => undefined,
		getSettings: () => (mode === null ? undefined : { codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => ["codemode", "tool_search"],
		setActiveTools: () => undefined,
	};
	return { pi, registered };
}

test("the door's description is the standing text's repl variant and names the bound, the timeout and the split", () => {
	const f = hostFixture("repl");
	activate(f.pi, makeDeps({ log: () => {} }));
	const door = f.registered.find((tool) => tool.name === "codemode");
	assert.ok(door, "no codemode door stands registered under repl");
	const description = String(door.description || "");
	const head = JSON.stringify(description.slice(0, 160));
	assert.ok(description.includes("512 MiB"), "the door's description does not name the memory bound: " + head);
	assert.ok(description.includes("300 s"), "the door's description does not name the timeout: " + head);
	assert.ok(description.includes("guarded"), "the door's description does not name the direct/guarded split: " + head);
	assert.ok(description.includes("persistent REPL"), "the door's description does not name the call shape: " + head);
	if (typeof door.close === "function") door.close();
});
