// The pi seam of the remaining workbench surface. OpenSpec planning lives in the native CLI and its skills;
// this file checks only what this extension registers and the host events its remaining hooks need.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import activate, { buildTools, makeDeps } from "./index.ts";

function host() {
const registered = [];
const events = new Map();
const pi = {
registerTool: (tool) => registered.push(tool.name),
on: (name, handler) => {
const held = events.get(name) || [];
held.push(handler);
events.set(name, held);
},
};
return { pi, registered, events };
}

function deps(home) {
return {
log: () => {},
stateFile: join(home, "state.json"),
cwd: () => home,
agentHome: () => home,
dataHome: () => home,
sourceRoot: () => home,
};
}

test("the unit registers its own tools and the background queue, and no bridge-owned names", () => {
const home = mkdtempSync(join(tmpdir(), "workbench-wiring-"));
try {
const { pi, registered } = host();
activate(pi, deps(home));
assert.deepEqual(registered.slice().sort(), [
"agent_files", "agent_rules", "bg_start", "bg_status", "bg_stop", "bg_take", "find_tool",
].sort());
for (const name of ["python", "restart_host", "journal", "ask_user_question", "openspec"]) {
assert(!registered.includes(name), `the unit still registers ${name}`);
}
const own = buildTools(makeDeps(deps(home))).map((tool) => tool.name);
assert.deepEqual(own.slice().sort(), ["agent_files", "agent_rules", "find_tool"].sort());
} finally {
rmSync(home, { recursive: true, force: true });
}
});

test("activation subscribes to the remaining rules, skill, background and shell hooks", () => {
const home = mkdtempSync(join(tmpdir(), "workbench-events-"));
try {
const { pi, events } = host();
activate(pi, deps(home));
for (const name of [
"before_agent_start", "tool_call", "tool_result", "message_end", "context",
"session_start", "session_shutdown", "session_compact", "session_compact_failed",
"session_tree", "cache_warming_decision", "agent_end", "agent_before_settle", "agent_settled",
]) {
assert((events.get(name) || []).length > 0, `no subscription for ${name}`);
}
} finally {
rmSync(home, { recursive: true, force: true });
}
});
