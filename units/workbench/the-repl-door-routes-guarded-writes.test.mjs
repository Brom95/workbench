// Row 3.1 of the-repl-door-is-wired-and-the-run-reaches-it: mutations under the guarded roots pass through the
// workbench's guarded write door under the REPL. The door hands the runtime the agent's home as a guarded root and
// a guard that refuses a cell's filesystem mutation under it - the machine's own rules and configuration are answered
// by agent_rules, not by a REPL cell - so a write the workbench would refuse is refused under the REPL too.
//
// This measurement reads the door through the injectable runtime factory (deps.replRuntimeFactory): the factory
// records the options the door hands the runtime, and the guard the door built is answered with mutation requests of
// its own. That a refusal leaves the file byte-identical is the runtime's own enforcement - repl-guards.test.mjs
// measures it live under node (a refused write answers an error and the pre-existing file stands untouched) - and
// stands here on the door's side of the measurement: the door passes the guarded root and the guard, and the guard
// refuses the agent's home and lets a write outside it stand.
//
// Red first: the door passed no guardedRoots and no guard, so the factory recorded none and a mutation under the
// agent's home was answered { ok: true } and would have landed on disk.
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

// A runtime factory that records the options the door hands it and answers execute like a bare REPL cell.
function makeRecordingFactory(record) {
	return (options) => {
		record.options = options;
		return {
			async execute() { return { isError: false, content: [{ type: "text", text: "" }] }; },
			close() {},
		};
	};
}

test("the door hands the runtime the agent's home as a guarded root and a guard that refuses a write under it", async () => {
	const record = {};
	const agentHome = "/machine/agent/home";
	const f = hostFixture("repl");
	activate(f.pi, makeDeps({ log: () => {}, agentHome: () => agentHome, replRuntimeFactory: makeRecordingFactory(record) }));
	const door = f.registered.find((tool) => tool.name === "codemode");
	assert.ok(door, "no codemode door stands registered under repl");

	await door.execute("call-1", { code: "1 + 1" });

	// The door passes the agent's home as a guarded root.
	const roots = record.options && record.options.guardedRoots;
	assert.ok(Array.isArray(roots) && roots.includes(agentHome),
		"the door passes no guarded root naming the agent's home: " + JSON.stringify(roots === undefined ? null : roots));

	// And a guard that refuses a mutation under the agent's home and lets one outside it stand.
	assert.equal(typeof (record.options && record.options.guard), "function", "the door passes no guard callback");
	const guard = record.options.guard;
	const under = await guard({ op: "writeFile", paths: [agentHome + "/RULES.md"] });
	assert.equal(under.ok, false, "a write under the agent's home was not refused: " + JSON.stringify(under));
	assert.ok(String(under.reason || "").length > 0, "the refusal names no reason: " + JSON.stringify(under));
	const nested = await guard({ op: "writeFile", paths: [agentHome + "/skills/thing/SKILL.md"] });
	assert.equal(nested.ok, false, "a write under a subdirectory of the agent's home was not refused: " + JSON.stringify(nested));
	const exact = await guard({ op: "writeFile", paths: [agentHome] });
	assert.equal(exact.ok, false, "a write to the agent's home itself was not refused: " + JSON.stringify(exact));
	const outside = await guard({ op: "writeFile", paths: ["/session/project/notes.txt"] });
	assert.equal(outside.ok, true, "a write outside the agent's home was refused: " + JSON.stringify(outside));
	if (typeof door.close === "function") door.close();
});
