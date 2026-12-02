// Rows 3.2 of enforced-drafts-and-mechanical-tool-choice (the shape that was) and 1.2 of
// guards-declare-instead-of-refusing (the shape that is). The reader word of 2026-11-20, answering which analysis
// outcome to open first: «Мы вообще не должны блокировать вызов инструмента на нашей стороне. Если модель
// вызывает что-то, чего мы не хотим, чтобы она вызывала или способом, который мы не хотим, чтобы она
// использовала, значит мы не правильно объявили эти инструменты или неправильно рассказали о них модели».
// So a call is not held back here: the search runs on the first attempt, and the pointer to the ready-made tools
// travels with its result. What is still named is the substitution: a search over files of a source kind; a
// reading of a log, a configuration file or a work record carries no pointer at all.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

function host() {
	const handlers = {};
	const logs = [];
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		// A tool the process reports also reports its declaration, and the pointer line is composed from it (row 2.3
		// of a-run-reaches-a-tool-by-its-own-words). The parameters are copied from what describeTool answers for
		// symbol_search on this machine - lang, limit, paths, query - 2026-11-26. ast_grep_search stands here
		// without one, which is what a process that reports a name without a description looks like.
		getAllTools: () => [
			{ name: "codemode", exposure: "model-only" },
			{ name: "symbol_search", exposure: "codemode", parameters: { properties: { lang: { type: "string" }, limit: { type: "number" }, paths: { type: "array" }, query: { type: "string" } } } },
			{ name: "ast_grep_search", exposure: "codemode" },
		],
		getActiveTools: () => ["codemode"],
	};
	activate(pi, makeDeps({ log: (m) => logs.push(String(m)) }));
	return { handlers, logs, outside: mkdtempSync(join(tmpdir(), "no-openspec-root-")) };
}

// One shell call, taken the way the harness takes it: the tool_call handlers first (any of them may block),
// then - only when the call was let through - the tool_result handlers, which may rewrite the result.
async function ask(f, command, callId) {
	const id = callId || "call-" + command.length;
	for (const handler of f.handlers.tool_call || []) {
		const answer = await handler({ toolName: "bash", toolCallId: id, toolInput: { command }, input: { command } }, { cwd: f.outside });
		if (answer !== undefined) return { blocked: answer, result: undefined };
	}
	let content = [{ type: "text", text: "the shell answered 4 line(s)" }];
	for (const handler of f.handlers.tool_result || []) {
		const patch = await handler({ toolName: "bash", toolCallId: id, input: { command }, content, isError: false }, { cwd: f.outside });
		if (patch && patch.content) content = patch.content;
	}
	return { blocked: undefined, result: content.map((part) => (part && part.text) || "").join(" ") };
}

// Rows 3.1 and 3.2 of the-codemode-description-stands-in-the-rules-alone, on the reader's word of 2026-12-02
// «Bash должен возвращать инструмент поиска инструментов, если ничего не нашел». Measured 2026-12-02 in this
// machine's own process through its own shell tool: grep -R 'zzz-never-matches-anything' over
// units/workbench/kernel.js answered an empty output with exit 1, rg of the same pattern the same, and
// ls /definitely/missing/path 2>&1 answered "ls: cannot access '/definitely/missing/path': No such file or
// directory" with exit 2 - a step that carries a fact of its own, which gains nothing.
function bareHost() {
	const handlers = {};
	const logs = [];
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
	};
	activate(pi, makeDeps({ log: (m) => logs.push(String(m)) }));
	return { handlers, logs, outside: mkdtempSync(join(tmpdir(), "no-reported-tools-")) };
}

// The same call taken twice over, with the answer the shell gave put in by the test: the shape of a step that
// found nothing is read from that answer, not from a run of the command.
async function askShell(f, command, answerText, isError) {
	const id = "call-" + command.length + "-" + answerText.length + "-" + String(isError) + "-" + f.logs.length;
	for (const handler of f.handlers.tool_call || []) {
		const answer = await handler({ toolName: "bash", toolCallId: id, toolInput: { command }, input: { command } }, { cwd: f.outside });
		if (answer !== undefined) return { blocked: answer, result: undefined };
	}
	let content = [{ type: "text", text: answerText }];
	for (const handler of f.handlers.tool_result || []) {
		const patch = await handler({ toolName: "bash", toolCallId: id, input: { command }, content, isError: !!isError }, { cwd: f.outside });
		if (patch && patch.content) content = patch.content;
	}
	return { blocked: undefined, result: content.map((part) => (part && part.text) || "").join(" ") };
}

test("a search this process reports no tool for names the finding answer and no catalog", async () => {
	const f = bareHost();
	const run = await askShell(f, "grep -R 'zzz-never-matches-anything' units/workbench/kernel.js", "the shell answered 0 line(s)", false);
	assert(/await tools\.find_tool\x28\{ query \}\x29/.test(run.result), "the pointer beside a search with no tool to name names no finding answer: " + String(run.result).slice(0, 400));
	assert(!/catalog of the mode notice|ALL_TOOLS|searchTools|describeTool/.test(run.result), "the pointer sends the run to a list the session is not given: " + run.result);
	assert(f.logs.some((l) => /source-search/.test(l)), "the journal named nothing about the pointer: " + f.logs.join(" | "));
});

test("a shell step that answered with nothing and did not succeed is answered with the finding answer", async () => {
	const f = host();
	const missing = await askShell(f, "ls /definitely/missing/path 2>/dev/null", '{"output":"","truncated":false,"exit_code":2,"wall_time_seconds":0.1}', false);
	assert(/await tools\.find_tool\x28\{ query \}\x29/.test(missing.result), "the answer that found nothing carries no finding answer: " + missing.result);
	const quiet = await askShell(f, "touch a-file-name", '{"output":"","truncated":false,"exit_code":0,"wall_time_seconds":0.1}', false);
	assert(!/find_tool/.test(quiet.result), "a step that succeeded quietly was given the finding line: " + quiet.result);
	const loud = await askShell(f, "cat notes.txt", '{"output":"three lines of notes","truncated":false,"exit_code":1,"wall_time_seconds":0.1}', false);
	assert(!/find_tool/.test(loud.result), "a step that answered with a fact of its own was given the finding line: " + loud.result);
	assert(f.logs.some((l) => /shell-found-nothing/.test(l)), "the journal named no call the line travelled with: " + f.logs.join(" | "));
});

test("a text search aimed at source files runs, and the pointer to the ready-made tools travels with its result", async () => {
	const f = host();
	const run = await ask(f, 'grep -rn "DocumentSendMaxBytes" internal/telegram/*.go');
	assert(run.blocked === undefined, "the call was blocked instead of run: " + JSON.stringify(run.blocked));
	assert(/symbol_search \{[^}]+\}/.test(run.result), "the result carries no pointer to the tool that reads names, with the shape a script writes: " + run.result);
	assert(/DocumentSendMaxBytes/.test(run.result), "the pointer does not quote the pattern that matched: " + run.result);
	assert(f.logs.some((l) => /source-search/.test(l)), "the pointer was not said in the journal either: " + f.logs.join(" | "));
});

test("the next call of any other command carries no refusal and no second pointer", async () => {
	const f = host();
	const first = await ask(f, 'grep -rn "DocumentSendMaxBytes" internal/telegram/*.go', "call-1");
	const second = await ask(f, "sed -n 10,40p internal/manager/manager.go", "call-2");
	assert(first.blocked === undefined && second.blocked === undefined, "a call was held back: " + JSON.stringify([first.blocked, second.blocked]));
	assert(!/symbol_search \{|ast_grep_search \{/.test(second.result), "a command that is not a text search was given a pointer anyway: " + second.result);
});

test("a search over a log, a configuration file or a work record runs and is left alone", async () => {
	const f = host();
	const reads = [
		'grep -i "error" /var/log/pibot.log',
		'grep -n "timeout" ~/.pi/agent/settings.json',
		'grep -rn "row 3.2" openspec/changes/guards-declare-instead-of-refusing',
		'grep -c "restart" ~/.pi/agent/sessions/--media-pibot/2026-11-19T11-31-21-871Z_01a1f393.jsonl',
	];
	const pointed = [];
	for (const [index, command] of reads.entries()) {
		const run = await ask(f, command, "read-" + index);
		if (run.blocked !== undefined) pointed.push(command + " -> blocked: " + JSON.stringify(run.blocked));
		else if (/symbol_search|ast_grep_search/.test(run.result)) pointed.push(command + " -> pointed");
	}
	assert(pointed.length === 0, "a reading of a log, a config file or a work record was interfered with: " + pointed.join(" | ") + ". Journal lines: " + f.logs.join(" | "));
});

test("the advice is said once for the same search, not on every repetition of it", async () => {
	const f = host();
	const first = await ask(f, 'grep -rn "budget" internal/telegram/*.go', "same-1");
	const again = await ask(f, 'grep -rn "budget" internal/telegram/*.go', "same-2");
	assert(first.blocked === undefined && again.blocked === undefined, "a search was held back: " + JSON.stringify([first.blocked, again.blocked]));
	assert(/symbol_search \{/.test(first.result), "the first search carried no pointer: " + first.result);
	assert(!/symbol_search \{/.test(again.result), "the same search was advised a second time: " + again.result);
});
