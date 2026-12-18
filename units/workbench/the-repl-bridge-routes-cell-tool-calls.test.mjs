// Row 1.2 of the-repl-door-is-wired-and-the-run-reaches-it: a REPL cell's tools.* calls reach the
// host's tools through the bridge's nested calls (ctx.executeTool) and are recorded on the result;
// the discovery calls read the session's tool inventory.
//
// Red first: while the bridge is unwired no makeReplToolBridge stands that routes a cell's tool call
// to the host - a cell's tools.read cannot reach the host's read tool. This test fails while the
// bridge is unwired.
import test from "node:test";
import assert from "node:assert/strict";
import { makeReplToolBridge } from "./repl/repl-tool-bridge.js";

function depsWithTools() {
	return {
		sessionToolInventory: () => ({
			registered: [
				{ name: "read", exposure: "direct", source: "", args: ["path"], actionValues: null, description: "Reads a file." },
				{ name: "bash", exposure: "direct", source: "", args: ["command"], actionValues: null, description: "Runs a command." },
			],
			declared: ["read", "bash"],
		}),
	};
}

function hostOutcome(text) {
	return { toolCall: { id: "nested-1" }, isError: false, result: { content: [{ type: "text", text }] } };
}

test("a cell's tools.read reaches the host tool through the bridge's nested call and is recorded", async () => {
	const executed = [];
	const ctx = {
		executeTool: (name, args, opts) => {
			executed.push({ name, args, opts });
			return Promise.resolve(hostOutcome("the file text"));
		},
	};
	const calls = [];
	const bridge = makeReplToolBridge({ toolCallId: "cell-1", ctx, deps: depsWithTools(), signal: undefined, calls, onUpdate: undefined });
	const caller = bridge.getToolCaller("read");
	assert.ok(caller, "no caller for tools.read - the bridge does not expose the host tool");
	const value = await caller({ path: "/tmp/x" });
	assert.equal(executed.length, 1, "the nested call did not run through ctx.executeTool");
	assert.equal(executed[0].name, "read", "the nested call ran under the wrong name");
	assert.deepEqual(executed[0].args, { path: "/tmp/x" }, "the nested call did not carry the cell's args");
	assert.equal(executed[0].opts && executed[0].opts.parentToolCallId, "cell-1", "the nested call lost its parent tool call id");
	assert.equal(value, "the file text", "the cell did not receive the host tool's text");
	const recorded = bridge.getCalls();
	assert.equal(recorded.length, 1, "the nested call was not recorded");
	assert.equal(recorded[0].status, "ok");
	assert.equal(recorded[0].name, "read");
});

test("the bridge's discovery calls read the session's tool inventory", async () => {
	const bridge = makeReplToolBridge({
		toolCallId: "cell-2",
		ctx: { executeTool: () => Promise.resolve(hostOutcome("")) },
		deps: depsWithTools(),
		signal: undefined,
		calls: [],
		onUpdate: undefined,
	});
	const described = await bridge.discover("describeTool", ["read"]);
	assert.ok(JSON.stringify(described).includes("Reads a file."), "describeTool did not read the session's inventory: " + JSON.stringify(described));
});
