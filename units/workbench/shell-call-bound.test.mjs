// Rows 1.1-1.4 of no-foreground-shell-step-runs-unbounded: a shell call that names no stop time is given the
// machine's bound, a call that names its own stop time keeps it, the bound is read from one setting, and a step
// the bound stopped says so to the run and in the journal.
//
// Run: bun test units/workbench/shell-call-bound.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

function host() {
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "shell-bound-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "shell-bound-home-"));
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		watchFile: () => ({ close: () => undefined }),
	}));
	const fire = async (name, event) => {
		const out = [];
		for (const h of handlers[name] || []) out.push(await h(event || {}, { cwd: SOURCE_ROOT }));
		return out;
	};
	const bounded = () => logs.filter((line) => /shell bound:/.test(line));
	return { logs, fire, bounded };
}

test("a shell call that names no stop time is given the machine's bound", async () => {
	const f = host();
	const event = { toolName: "bash", toolCallId: "shell-1", input: { command: "sleep 5" } };
	await f.fire("tool_call", event);
	assert(event.input.timeout === 120, "the call that named no stop time was not given the bound of 120 seconds: " + JSON.stringify(event.input));
	const lines = f.bounded();
	assert(lines.length === 1, "the journal did not name the call it bounded: " + JSON.stringify(lines));
	assert(lines[0].indexOf("shell-1") !== -1 && lines[0].indexOf("120") !== -1, "the journal line names neither the call nor the value put in: " + lines[0]);
});

test("a call that names its own stop time keeps it, however long it is", async () => {
	const f = host();
	const event = { toolName: "bash", toolCallId: "shell-2", input: { command: "sleep 240", timeout: 300 } };
	await f.fire("tool_call", event);
	assert(event.input.timeout === 300, "the bound was written over a stop time the call named itself: " + JSON.stringify(event.input));
	assert(f.bounded().length === 0, "a call that planned its own bound was bounded anyway: " + JSON.stringify(f.bounded()));
});

test("the bound is read from one setting and the journal names it", async () => {
	process.env.WORKBENCH_SHELL_BOUND_SECONDS = "30";
	let f = host();
	const event = { toolName: "bash", toolCallId: "shell-3", input: { command: "sleep 9" } };
	await f.fire("tool_call", event);
	assert(event.input.timeout === 30, "the setting WORKBENCH_SHELL_BOUND_SECONDS=30 did not bound the call at 30 seconds: " + JSON.stringify(event.input));
	const lines = f.bounded();
	assert(lines.length === 1 && lines[0].indexOf("WORKBENCH_SHELL_BOUND_SECONDS") !== -1 && lines[0].indexOf("30") !== -1, "the journal line names neither the setting nor the value: " + JSON.stringify(lines));
	delete process.env.WORKBENCH_SHELL_BOUND_SECONDS;
	f = host();
	const plain = { toolName: "bash", toolCallId: "shell-4", input: { command: "sleep 9" } };
	await f.fire("tool_call", plain);
	assert(plain.input.timeout === 120, "without the setting the bound is not 120 seconds: " + JSON.stringify(plain.input));
});

test("a step the bound stopped says so in the answer and the journal", async () => {
	const f = host();
	const event = { toolName: "bash", toolCallId: "shell-5", input: { command: "sleep 600" } };
	await f.fire("tool_call", event);
	const cut = await f.fire("tool_result", { toolName: "bash", toolCallId: "shell-5", content: [{ type: "text", text: "timeout:120" }] });
	const told = cut.filter((out) => out && Array.isArray(out.content) && JSON.stringify(out.content).indexOf("bound") !== -1)[0];
	assert(told !== undefined, "a step cut by the bound was handed back without naming the bound that stopped it: " + JSON.stringify(cut).slice(0, 240));
	const lines = f.bounded();
	assert(lines.some((line) => line.indexOf("stopped") !== -1 && line.indexOf("shell-5") !== -1), "the journal does not carry the fact that this step was stopped: " + JSON.stringify(lines));
	const normal = await f.fire("tool_result", { toolName: "bash", toolCallId: "shell-6", content: [{ type: "text", text: "finished" }] });
	assert(normal.every((out) => !out || !Array.isArray(out.content) || JSON.stringify(out.content).indexOf("bound") === -1), "a call that ran normally was told about a bound it never met: " + JSON.stringify(normal).slice(0, 240));
});
