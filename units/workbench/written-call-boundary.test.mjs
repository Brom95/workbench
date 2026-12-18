// Row 1.1 of unexecuted-calls-are-carried-back-in-the-run. A run of a codemode-only session that writes its whole
// tool call as text ends today with the reader told about it and the agent told afterwards. This fixture asks the
// turn boundary pi offers instead: the machine hands the model the script form inside the same run and asks for one
// further provider request, so the run answers and the reader hears nothing about the ending.
//
// The markup shape is the one the bridge already recognizes: <tool_call> / <function=NAME>, and the whole-message test
// is the bridge's own rule (internal/ui/telegram/bot.go harnessCallIsWhole) - a message that is nothing but call
// markup. Prose that quotes markup is a different case and is left to today's line beside the answer.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "index.ts");
const TOOLS = [
	"agent_files", "openspec", "openspec", "openspec", "openspec",
	"openspec", "openspec", "openspec", "openspec", "restart_host", "journal",
];

// pi's own four, the names a codemode script reaches without this repository registering anything.
const PI_SCRIPT_BUILTINS = ["read", "write", "edit", "bash"];

function hostFixture(mode, declaredNames) {
	const handlers = {};
	const logs = [];
	let declared = declaredNames || ["codemode", "tool_search"];
	const registered = TOOLS.map((name) => ({ name, exposure: "deferred", sourceInfo: { path: SRC } })).concat([
		{ name: "codemode", exposure: "model-only", sourceInfo: { path: "builtin:codemode" } },
		// pi records the model-side finding call as model-only, not direct (dist/extensions/tool-search/tool.js:248),
		// and direct is what the mode hides - so a fixture that writes it direct teaches the code to correct a call the
		// model really is offered.
		{ name: "tool_search", exposure: "model-only", sourceInfo: { path: "builtin:tool-search" } },
		// What the bridge's pi process declares beside the mode's own call: pi's four script tools. pi records them at
		// direct exposure, and direct-and-declared is exactly what its loadout hides from the model in mode "only"
		// (dist/extensions/codemode/tool.js, prepareCodemodeLoadout near line 284).
		...PI_SCRIPT_BUILTINS.map((name) => ({ name, exposure: "direct", sourceInfo: { path: "builtin:" + name } })),
	]);
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => (mode === null ? undefined : { codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => declared,
		setActiveTools: (names) => { declared = names.slice(); },
	};
	return { pi, handlers, logs, outside: mkdtempSync(join(tmpdir(), "no-openspec-root-")) };
}

// The turn boundary as pi hands it: the finalized assistant message, the turn's tool results (none, in every case
// here - the call never became a call), and the fields a boundary handler is asked to return alongside its entries.
function turnEvent(text, turnIndex) {
	return {
		turnIndex,
		messageEntryId: "entry-" + turnIndex,
		toolResultEntryIds: [],
		outcome: "completed",
		toolResults: [],
		message: { role: "assistant", content: [{ type: "text", text }] },
		entries: [],
		context: {},
	};
}

function writtenCall(name, body) {
	return "<tool_call>\n<function=" + name + ">\n" + (body || "<parameter=x>1</parameter>") + "\n</function>\n</tool_call>";
}

// Every turn_end handler in load order; returns what each one proposed, so the test reads the boundary's
// proposal rather than the extension's internals.
async function endTurns(f, events) {
	const proposed = [];
	for (const event of events) {
		let carried = event.entries;
		for (const handler of f.handlers.turn_end || []) {
			const out = await handler({ ...event, entries: carried }, { cwd: f.outside, cwd2: undefined });
			if (out) proposed.push(out);
			if (out && Array.isArray(out.entries)) carried = out.entries;
		}
	}
	return proposed;
}

test("a codemode-only run that writes the whole call as text is corrected inside the run", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: (line) => f.logs.push(line) }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("tools_write"), 0)]);
	const ask = proposed.find((p) => p.continue === true);
	assert(ask, "nothing asked this run for one more provider request after it wrote the whole call as text; the boundary was handed: " + JSON.stringify(proposed));
	const entries = ask.entries || [];
	const message = entries.find((e) => e && e.type === "custom_message");
	assert(message, "the continuation was asked without a machine-authored message for the model to read; the entries proposed were: " + JSON.stringify(entries.map((e) => e && e.type)));
	const body = String(message.content);
	assert(body.includes("tools.write({"), "the message does not name the script form that reaches the tool (expected tools.write({ ... })): " + body);
	assert(body.includes("<tool_call>") || body.includes("written as text"), "the message does not say what the run just did, so the model cannot tell which of its own messages is being answered: " + body);
});

test("a name no script of this session declares is corrected without a form being invented", async () => {
	// Row 1.2. The trap this closes is the one commit 1ac0616 closed on the Go side: offering tools._read, a form that
	// exists nowhere, because the shape of the name was mistaken for a name. Here the asked name is tools_code_mode,
	// whose inner name nothing declares.
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("tools_code_mode"), 0)]);
	const ask = proposed.find((p) => p.continue === true);
	assert(ask, "an unmapped name of the nested shape was handed no correction at the boundary; the boundary was handed: " + JSON.stringify(proposed));
	const message = (ask.entries || []).find((e) => e && e.type === "custom_message");
	assert(message, "the continuation was asked with no message for the model to read: " + JSON.stringify((ask.entries || []).map((e) => e && e.type)));
	const body = String(message.content);
	// Row 3.3, on the reader's word of 2026-12-02 that pibot must know nothing about what is not part of pibot and the
	// extension belonging to it: the two correction sentences are no longer held to one vocabulary. Each side is held
	// to its own lane - it names no finding call or reading of a program it does not own, and it invents no form.
	for (const reach of ["searchTools", "describeTool", "ALL_TOOLS"]) {
		assert(!body.includes(reach), "the correction names " + reach + ", a script reading this extension does not ship: " + body);
	}
	assert(body.includes("tools.find_tool({ query })"), "the correction names no finding answer of its own: " + body);
	assert(!body.includes("tools.code_mode("), "the correction invented a form for a name no script of this session declares: " + body);
	assert(!body.includes("tools._code_mode("), "the correction kept an underscore of the shape inside the name: " + body);
	// The bridge's own sentence, read from the checkout the machine installs from, is held to the same boundary and to
	// nothing more. It is not held to this extension's vocabulary - that vocabulary is not part of the bridge either.
	const bridgeCheckout = process.env.WORKBENCH_CHECKOUT || join(HERE, "..", "..", "..", "pibot");
	const go = readFileSync(join(bridgeCheckout, "internal", "agent", "pi", "protocol.go"), "utf8");
	const marker = "func ClosingAskForUnexecutedCallNamed";
	const at = go.indexOf(marker);
	assert(at !== -1, "the cross-check could not find " + marker + " in " + bridgeCheckout + "/internal/agent/pi/protocol.go");
	const rest = go.slice(at);
	const askRegion = rest.slice(0, !rest.includes("\nfunc ") ? rest.length : rest.indexOf("\nfunc "));
	for (const foreign of ["searchTools", "describeTool", "ALL_TOOLS", "find_tool"]) {
		assert(!askRegion.includes(foreign), "the bridge names " + foreign + " in the ask it composes, a reading of a program the bridge owns neither: " + askRegion.slice(0, 500));
	}
	assert(askRegion.includes("this bridge knows no script that declares one of that inner name"), "the bridge's ask no longer states the one fact it knows about an undeclared inner name: " + askRegion.slice(0, 500));
});

test("a name the session is declared does not get corrected into a script", async () => {
	// Row 1.2, second arm: the model may call codemode and the finding call as calls of its own. Correcting one of
	// those into a script would send the run the wrong way on purpose.
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("codemode"), 0)]);
	assert.equal(proposed.length, 0, "a call of a tool this session declares was corrected anyway: " + JSON.stringify(proposed));
});

// The run-start boundary as pi hands it, used only to ask whether the correction's own memory starts a run clean.
async function startRun(f) {
	for (const handler of f.handlers.agent_start || []) await handler({ turnIndex: 0 }, { cwd: f.outside });
}

test("a written call to a name the model is shown as its own call is left to the bridge's ending", async () => {
	// Row 1.2 of a-written-call-to-a-hidden-tool-name-is-corrected-in-the-run, read beside row 1.1: the declared list
	// stops being proof only where the harness hides the name. The finding call is declared and recorded model-only, so
	// the model can make that call of its own and the boundary has nothing to send it into.
	const f = hostFixture("only", ["codemode", "tool_search", "read", "write", "edit", "bash"]);
	activate(f.pi, makeDeps({ log: (line) => f.logs.push(String(line)) }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("tool_search"), 0)]);
	assert.equal(proposed.length, 0, "a call the model is shown as its own was corrected into a script: " + JSON.stringify(proposed));
	assert.equal(f.logs.filter((l) => String(l).includes("written-call-caught")).length, 0, "the boundary logged a repair it did not ask for: " + JSON.stringify(f.logs));
});

test("a written call to a name the harness hides from the model is corrected with the script form", async () => {
	// Row 1.1 of a-written-call-to-a-hidden-tool-name-is-corrected-in-the-run. The declared list of a codemode-only
	// session carries pi's own four, while the prompt the model reads does not - pi hides the direct names it declares
	// in that mode - so a name standing on that list is not proof the model was offered the call. The miss this closes
	// was read live: the bridge wrote `run closed with no answer ... kind=call_not_executed tool=write` at
	// 2026-11-19 02:43:55 and the reader got the bridge's sentence about it, while the same mechanism corrected a
	// written tools_write in the next process at 06:04:02.
	const f = hostFixture("only", ["codemode", "tool_search", "read", "write", "edit", "bash"]);
	activate(f.pi, makeDeps({ log: (line) => f.logs.push(String(line)) }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("write"), 0)]);
	const ask = proposed.find((p) => p.continue === true);
	assert(ask, "a run that wrote a whole call to write as text was handed no correction because the name stands on the session's declared list; the boundary proposed: " + JSON.stringify(proposed));
	const message = (ask.entries || []).find((e) => e && e.type === "custom_message");
	assert(message, "the continuation was asked with no message for the model to read: " + JSON.stringify((ask.entries || []).map((e) => e && e.type)));
	const body = String(message.content);
	assert(body.includes("tools.write({"), "the correction does not name the script form that reaches the hidden name: " + body);
	const line = f.logs.find((l) => String(l).includes("written-call-caught"));
	assert(line, "the repair wrote no journal line, so how many such endings were repaired in a run cannot be read: " + JSON.stringify(f.logs));
	for (const part of ["name=write", "form=tools.write({ ... })", "attempt=1"]) {
		assert(String(line).includes(part), "the correction line does not carry " + part + ": " + line);
	}
});

test("one run is corrected twice at most, and never twice for the same name", async () => {
	// Row 1.3. pi's own docs name the hazard: a boundary that asks for continuation without a guard is asked again
	// after the next response, and can loop. The bound here is two per run, and a name already corrected is refused
	// before the bound is spent, because the first correction already named the exact form.
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const proposed = await endTurns(f, [
		turnEvent(writtenCall("tools_write"), 0),
		turnEvent(writtenCall("tools_write"), 1),
		turnEvent(writtenCall("tools_bash"), 2),
		turnEvent(writtenCall("tools_read"), 3),
	]);
	const asked = proposed.filter((p) => p.continue === true);
	assert.equal(asked.length, 2, "the run was handed " + asked.length + " continuations where the bound is two: " + JSON.stringify(proposed.map((p) => p && p.continue)));
	const second = String(asked[0].entries.find((e) => e.type === "custom_message").content);
	const third = String(asked[1].entries.find((e) => e.type === "custom_message").content);
	assert(second.includes("tools.write({"), "the first correction did not name the form for tools_write: " + second);
	assert(third.includes("tools.bash({"), "the second correction did not name the form for the next name: " + third);
});

test("the bound of a correction starts clean when a new run starts", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	const first = await endTurns(f, [turnEvent(writtenCall("tools_write"), 0), turnEvent(writtenCall("tools_write"), 1)]);
	assert.equal(first.filter((p) => p.continue === true).length, 1, "the same name was corrected twice inside one run: " + JSON.stringify(first.map((p) => p && p.continue)));
	await startRun(f);
	const next = await endTurns(f, [turnEvent(writtenCall("tools_write"), 0)]);
	assert.equal(next.filter((p) => p.continue === true).length, 1, "the bound of the run before was still spent when this run started: " + JSON.stringify(next.map((p) => p && p.continue)));
});

test("every correction leaves one line naming the name, the form and the attempt", async () => {
	// Row 1.4: the count of repaired endings is read from the journal, so the line is the measurement.
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: (line) => f.logs.push(String(line)) }));
	await endTurns(f, [turnEvent(writtenCall("tools_write"), 0), turnEvent(writtenCall("tools_bash"), 1)]);
	const lines = f.logs.filter((l) => l.includes("written-call-caught"));
	assert.equal(lines.length, 2, "the two corrections left " + lines.length + " lines: " + JSON.stringify(f.logs));
	const fieldsOf = (line, name, form, attempt) =>
		line.includes("written-call-caught") && line.includes("turn=") && line.includes("name=" + name) && line.includes("form=" + form) && line.includes("attempt=" + attempt);
	assert(fieldsOf(lines[0], "tools_write", "tools.write({ ... })", "1"), "the first correction line does not name turn, name, form and attempt: " + lines[0]);
	assert(fieldsOf(lines[1], "tools_bash", "tools.bash({ ... })", "2"), "the second correction line: " + lines[1]);
});

// The boundary pi actually fires for this ending, read live from a nested pi of this project on 2026-11-18: the run
// wrote whole markup, no tool call ran, and the stream held 12 turn_start against 11 turn_end - the turn that ends a
// run without a call never reaches the loop's finishTurn, which is where pi dispatches turn_end
// (dist/core/agent-session.js, _dispatchTurnEndBoundary near line 569). The boundary that does fire is
// agent_before_settle near line 1636, and its event carries outcome only - no message - so the extension has to read
// back the assistant text it saw finalized at message_end.
async function settleRun(f, message, outcome) {
	for (const handler of f.handlers.message_end || []) await handler({ message, turnIndex: 0 }, { cwd: f.outside });
	const proposed = [];
	for (const handler of f.handlers.agent_before_settle || []) {
		const out = await handler({ outcome: outcome || "completed", entries: [] }, { cwd: f.outside });
		if (out) proposed.push(out);
	}
	return proposed;
}

test("the ending that closes a run without a tool call is corrected at the settle boundary", async () => {
	const flogs = [];
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: (line) => flogs.push(String(line)) }));
	const proposed = await settleRun(f, { role: "assistant", content: [{ type: "text", text: writtenCall("tools_write") }] });
	const ask = proposed.find((p) => p.continue === true);
	assert(ask, "nothing was asked at agent_before_settle for a run that closed on whole markup; the handlers registered for that boundary: " + ((f.handlers.agent_before_settle || []).length));
	const message = (ask.entries || []).find((e) => e && e.type === "custom_message");
	assert(message, "the settle boundary asked for continuation with no message for the model: " + JSON.stringify((ask.entries || []).map((e) => e && e.type)));
	assert(String(message.content).includes("tools.write({"), "the settle correction did not name the form: " + String(message.content));
	assert(flogs.some((l) => l.includes("written-call-caught") && l.includes("boundary=settle")), "the settle correction wrote no line naming the boundary it answered: " + JSON.stringify(flogs));
});

test("a run whose last assistant message was answered by a tool result is not corrected at the settle boundary", async () => {
	const f = hostFixture("only");
	activate(f.pi, makeDeps({ log: () => {} }));
	for (const handler of f.handlers.message_end || []) {
		await handler({ message: { role: "assistant", content: [{ type: "text", text: writtenCall("tools_write") }] }, turnIndex: 0 }, { cwd: f.outside });
		await handler({ message: { role: "tool", content: [{ type: "text", text: "a call ran" }] }, turnIndex: 0 }, { cwd: f.outside });
	}
	const proposed = [];
	for (const handler of f.handlers.agent_before_settle || []) {
		const out = await handler({ outcome: "completed", entries: [] }, { cwd: f.outside });
		if (out) proposed.push(out);
	}
	assert.equal(proposed.filter((p) => p.continue === true).length, 0, "a run that ended after a tool result was corrected at settle anyway: " + JSON.stringify(proposed));
});

test("a session whose harness is not codemode-only is left alone at that boundary", async () => {
	const f = hostFixture("off");
	activate(f.pi, makeDeps({ log: () => {} }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("tools_write"), 0)]);
	assert.equal(proposed.length, 0, "a session that is not codemode-only was handed a boundary correction: " + JSON.stringify(proposed));
});

// The repl mode reads the same as `only` at this boundary, and the reading is measured rather than assumed.
// Measured 2026-12-18, three fresh repl sessions run through `pi -p` wrote their call as text - `tools.bash`,
// `tools.codemode` and a cell for 6*7 - with no toolCall block in the transcript and nothing in the extension
// answering any of them, because this correction stood behind `mode !== "only"` and a repl session never reached
// it. The shape of the failure is the one this file was written for, so the mode that produces it is handed the
// same correction.
test("a repl run that writes the whole call as text is corrected inside the run", async () => {
	const f = hostFixture("repl");
	activate(f.pi, makeDeps({ log: (line) => f.logs.push(line) }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("tools.bash"), 0)]);
	const ask = proposed.find((p) => p.continue === true);
	assert(ask, "a repl run wrote the whole call as text and the boundary handed nothing back; the boundary was handed: " + JSON.stringify(proposed));
	const message = (ask.entries || []).find((e) => e && e.type === "custom_message");
	assert(message, "the repl correction carried no message for the model to read; the entries proposed were: " + JSON.stringify((ask.entries || []).map((e) => e && e.type)));
	const body = String(message.content);
	assert(body.includes("tools.bash({"), "the repl correction does not name the form that reaches the tool from inside a cell: " + body);
	assert(body.includes("written as text"), "the repl correction does not say what the run just did: " + body);
	assert(f.logs.some((l) => l.includes("written-call-caught") && l.includes("name=tools.bash")), "the repl correction wrote no journal line naming the call it caught: " + JSON.stringify(f.logs));
});

test("under repl the session's one standing declaration is not treated as hidden", async () => {
	// The carrier keeps a single declaration standing and hides every other one, so the door itself is a call the
	// model really is offered and a written call of it is left to the ending - while a direct tool of the session is
	// hidden and its written call is the whole ask. Both halves are read here, because the two answers differ only
	// by the name and a fixture that handed the door the hidden reading would teach the code to correct a real call.
	const f = hostFixture("repl", ["codemode", "bash"]);
	activate(f.pi, makeDeps({ log: () => {} }));
	const proposed = await endTurns(f, [turnEvent(writtenCall("codemode"), 0)]);
	assert.equal(
		proposed.filter((p) => p.continue === true).length,
		0,
		"a written call of the one declaration a repl session keeps was corrected as though nothing offered it: " + JSON.stringify(proposed),
	);
	const f2 = hostFixture("repl", ["codemode", "bash"]);
	activate(f2.pi, makeDeps({ log: () => {} }));
	const proposed2 = await endTurns(f2, [turnEvent(writtenCall("bash"), 0)]);
	assert.ok(
		proposed2.some((p) => p.continue === true),
		"a written call of a tool the carrier hid from a repl session was left unanswered: " + JSON.stringify(proposed2),
	);
});
