// Rows 4.3-4.5 of the-rule-check-leaves-and-the-tool-notice-is-unified: the sentence that names a ready-made tool
// beside the shell work a step did is composed from the tool catalog this repository carries and from the tools
// the process reports - a tool pi-stategate registers (python) and a tool another extension registers (the lens
// code-pattern tools) alike. Red first (2026-12-04): today the sentence fires for one shape only, a text search over a source
// kind (index.ts TEXT_SEARCH_VERBS), and the tool it names is picked by hand in pointerTool.
//
//   bun test --timeout 30000 units/workbench/tool-notice-names-the-tool-a-step-ran-into.test.mjs
//
// The line a run reads today, copied from what this machine's own guard printed in the session that opened this
// change: "workbench: grep over index.ts searches the text of files of a source kind (*.ts). That question answers
// more directly from symbol_search { query, limit, paths, lang }, called from a codemode script. The pattern you
// were looking for stands in the call: sessionToolInventory. This search ran; the shell is not held back here."
// The tests below ask for that same sentence for a program the step ran instead of a search it ran.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const REPORTED = [
	{ name: "codemode", exposure: "model-only" },
	// The parameters the python tool declares when pi-stategate reports it: the source and a timeout in seconds.
	{ name: "python", exposure: "codemode", parameters: { properties: { code: { type: "string" }, timeout: { type: "number" } } } },
	{ name: "symbol_search", exposure: "codemode", parameters: { properties: { query: { type: "string" }, limit: { type: "number" }, paths: { type: "array" }, lang: { type: "string" } } } },
];

function host(reported) {
	const handlers = {};
	const logs = [];
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => reported,
		getActiveTools: () => ["codemode"],
	};
	activate(pi, makeDeps({ log: (m) => logs.push(String(m)) }));
	return { handlers, logs, outside: mkdtempSync(join(tmpdir(), "tool-notice-")) };
}

// One shell step, taken the way the harness takes it: the tool_call handlers first (any of them may block), then
// the tool_result handlers, which may add a line beside the answer that ran.
async function ask(f, command, answerText) {
	const id = "call-" + command.length + "-" + f.logs.length;
	for (const handler of f.handlers.tool_call || []) {
		const blocked = await handler({ toolName: "bash", toolCallId: id, toolInput: { command }, input: { command } }, { cwd: f.outside });
		if (blocked !== undefined) return { blocked, result: undefined };
	}
	let content = [{ type: "text", text: answerText || "the shell answered 4 line(s)" }];
	for (const handler of f.handlers.tool_result || []) {
		const patch = await handler({ toolName: "bash", toolCallId: id, input: { command }, content, isError: false }, { cwd: f.outside });
		if (patch && patch.content) content = patch.content;
	}
	return { blocked: undefined, result: content.map((p) => (p && p.text) || "").join(" ") };
}

test("a shell step that runs python is answered with the reported python tool (4.3)", async () => {
	const f = host(REPORTED);
	const run = await ask(f, "python3 survey/scan.py");
	assert(run.blocked === undefined, "the call was held back instead of run: " + JSON.stringify(run.blocked));
	assert(/python \{[^}]*code[^}]*timeout[^}]*\}/.test(run.result), "the answer names no python tool with the arguments a script writes for it: " + run.result.slice(0, 400));
	assert(f.logs.some((l) => /tool-notice/.test(l)), "the journal named no notice beside the step: " + f.logs.join(" | "));
});

test("a tool another extension registers is named in the same shape as the reported python tool (4.3)", async () => {
	const f = host(REPORTED);
	const program = await ask(f, "python3 survey/scan.py");
	const search = await ask(f, "grep -rn DocumentSendMaxBytes units/workbench/index.ts");
	assert(/answers more directly from python \{/.test(program.result), "the sentence for the reported python tool is not the sentence the machine already writes: " + program.result.slice(0, 400));
	assert(/answers more directly from symbol_search \{/.test(search.result), "the sentence for the tool another extension registers is not the same shape: " + search.result.slice(0, 400));
});

test("shell work the python tool does not answer is left without a python notice (4.3)", async () => {
	const f = host(REPORTED);
	const run = await ask(f, "ls -1 survey");
	assert(!/python \{/.test(run.result), "listing work was sent to the python tool: " + run.result.slice(0, 400));
});

test("a shell step that runs python with no python tool reported keeps its output and exit (4.3)", async () => {
	const f = host([{ name: "codemode", exposure: "model-only" }]);
	const run = await ask(f, "python3 survey/scan.py", "the shell answered 4 line(s)\nexit 0");
	assert(run.result.includes("the shell answered 4 line(s)"), "the shell output did not stand: " + run.result.slice(0, 400));
	assert(run.result.includes("exit 0"), "the shell exit did not stand: " + run.result.slice(0, 400));
	assert(/tools\.find_tool\x28\{ query \}\x29/.test(run.result), "no finding answer was named for work no reported tool answers: " + run.result.slice(0, 400));
	assert(!/python \{/.test(run.result), "a tool the process does not report was named: " + run.result.slice(0, 400));
});

test("the same command is not advised a second time (4.3)", async () => {
	const f = host(REPORTED);
	const first = await ask(f, "python3 survey/scan.py");
	const again = await ask(f, "python3 survey/scan.py");
	assert(/python \{/.test(first.result), "the first step carried no notice: " + first.result.slice(0, 400));
	assert(!/python \{/.test(again.result), "the same step was advised twice: " + again.result.slice(0, 400));
});
