// Rows 1.1-1.3 of the-machine-counts-how-its-runs-fail: the deaths of a run's scripts are sorted into a fixed
// set of class names, the tail of the waiting is printed as a number, and the same reading answers a window of
// days instead of one blended file.
//   bun test measure/wrapper-call-scan.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HERE = new URL(".", import.meta.url).pathname;
const SCRIPT = join(HERE, "wrapper-call-scan.py");

// A planted record: each codemode call carries a script that opens doors, and each result says whether the
// script lived. The shapes are the ones a pi session record holds (message.role, toolCall blocks, toolResult).
function callLine(id, code) {
	return JSON.stringify({ message: { role: "assistant", content: [{ type: "toolCall", name: "codemode", id, arguments: { code } }] } });
}

function resultLine(id, seconds, died, text, extraBlocks) {
	const content = [{ type: "text", text }];
	for (const block of (extraBlocks || [])) content.push({ type: "text", text: block });
	return JSON.stringify({ message: { role: "toolResult", toolCallId: id, toolName: "codemode", durationMs: Math.round(seconds * 1000), isError: died, content } });
}

function scratchFile(name, lines) {
	const dir = mkdtempSync(join(tmpdir(), "wrapper-scan-"));
	const path = join(dir, name);
	writeFileSync(path, lines.join("\n") + "\n");
	return path;
}

function run(args) {
	const started = spawnSync("python3", [SCRIPT, ...args], { encoding: "utf8" });
	assert.equal(started.status, 0, "the reading ran: " + (started.stderr || started.stdout).slice(0, 300));
	return started.stdout;
}

const DEATHS = [
	["d1", 3, "Script error: SyntaxError: Unexpected token ')'"],
	["d2", 4, "Script error: TypeError: bounded.get is not a function"],
	["d3", 5, "Validation failed for tool: args.root must be a string"],
	["d4", 6, "timeout:120"],
	["d5", 7, "Error: 🔄 RETRYABLE — Edit target not found edits[0].oldText (\"// the standing rules part\") must match a unique region"],
	["d6", 8, "the door answered in words no class covers"],
];

function plantedLines(extra) {
	const lines = [JSON.stringify({ message: { role: "user", content: [{ type: "text", text: "read the record" }] } })];
	for (const [id, seconds, text] of DEATHS) {
		lines.push(callLine(id, 'await tools.bash({ command: "scan " + ' + JSON.stringify(id) + " })"));
		lines.push(resultLine(id, seconds, true, text));
	}
	for (const row of (extra || [])) {
		lines.push(callLine(row[0], 'await tools.bash({ command: "sleep" })'));
		lines.push(resultLine(row[0], row[1], false, "the shell answered"));
	}
	return lines;
}

test("deaths are sorted into the fixed class names, and one that matches none is unclassified (1.1)", async () => {
	const out = run([scratchFile("2026-11-27T10-00-00-000Z_planted.jsonl", plantedLines([["s1", 20]]))]);
	const classes = ["script did not parse", "script ran and faulted", "tool refused the argument", "call cancelled or cut by its bound", "edit changed nothing"];
	for (const name of classes) {
		const line = out.split("\n").find((row) => row.indexOf(name) !== -1);
		assert(line !== undefined, "the reading printed no class named " + JSON.stringify(name) + ": " + out.slice(0, 500));
		assert(/\s\d+/.test(line), "the class line carries no count: " + line);
	}
	const unclassified = out.split("\n").find((row) => /\d+\s+unclassified/.test(row));
	assert(unclassified !== undefined, "a death that matches no class was dropped instead of reported: " + out.slice(0, 600));
});

test("the tail of the waiting is printed as seconds, the longest call, and its share (1.2)", async () => {
	const out = run([scratchFile("2026-11-27T11-00-00-000Z_planted.jsonl", plantedLines([["long", 120], ["mid", 90], ["short", 20]]))]);
	assert(/210/.test(out), "the seconds held by calls over a minute are not printed: " + out.slice(-700));
	assert(/120\.0/.test(out), "the longest call is not named: " + out.slice(-700));
	assert(/the tail holds \d+%/.test(out), "the share of the total is not printed: " + out.slice(-700));
	assert(/longest call: 120\.0s\s+\(\d+%/.test(out), "the longest call carries no share of the total: " + out.slice(-700));
});

test("the same reading answers a window of days and keeps the days apart (1.3)", async () => {
	const first = scratchFile("2026-11-27T12-00-00-000Z_day.jsonl", plantedLines([["s1", 20]]));
	const second = scratchFile("2026-11-28T12-00-00-000Z_day.jsonl", plantedLines([["s1", 30], ["s2", 40]]));
	const out = run([first, second]);
	assert(/2026-11-27/.test(out) && /2026-11-28/.test(out), "the days are not named: " + out.slice(0, 700));
	const dayLines = out.split("\n").filter((row) => /2026-11-2[78]/.test(row));
	assert(dayLines.length >= 2, "the two days were blended into one total: " + out.slice(0, 700));
	const sections = out.split("\n").reduce((parts, row) => {
		const day = row.match(/^day (2026-11-2[78])/);
		if (day) parts.push({ day: day[1], rows: [] });
		if (parts.length) parts[parts.length - 1].rows.push(row);
		return parts;
	}, []);
	assert(sections.length === 2, "the window did not answer two days: " + out.slice(0, 700));
	for (const section of sections) {
		const body = section.rows.join("\n");
		assert(/deaths by class:/.test(body), "the day " + section.day + " answers with no class section: " + body.slice(0, 300));
		assert(/script did not parse\s*\n?\s*\d|\d+\s+script did not parse/.test(body) || /deaths by class:\n\s+\d+\s+script did not parse/.test(body), "the day " + section.day + " names no class beside its counts: " + body.slice(0, 400));
	}
});

// Row 1.4 of the-standing-rules-block-is-placed-and-counted asks this reading for its numbers in a form
// another reading can consume: --json answers each record as data instead of printed lines.
test("the reading answers as data when asked (--json)", () => {
	const planted = [
		callLine("j1", "await tools.bash({ command: 'ls' })"),
		resultLine("j1", 2, true, "Script error:\nSyntaxError: Unexpected token ')'"),
		callLine("j2", "await tools.read({ path: 'x.md' })"),
		resultLine("j2", 1, false, "file contents"),
	];
	const file = scratchFile("one.jsonl", planted);
	const out = run([file, "--json"]);
	const answer = JSON.parse(out);
	assert(Array.isArray(answer) && answer.length === 1, "one window per record: " + out.slice(0, 300));
	const one = answer[0];
	assert(one.calls >= 2, "the window names no call count: " + JSON.stringify(one).slice(0, 300));
	assert(one.classes && one.classes["script did not parse"] >= 1, "the window names no death class: " + JSON.stringify(one).slice(0, 300));
	assert(one.sessions === 1, "the window does not say how many records it read: " + JSON.stringify(one).slice(0, 200));
});

// Row 1.3 of the-tool-surface-answers-its-own-failures: the two classes the analysis counted - scripts that
// never parsed, and workflow calls refused for the shape of their arguments - are re-counted over records that
// carry the mechanisms beside them, so the comparison is a reading and not a memory.
//
// Red first (2026-11-29, before the flag existed): the reading answered
//   usage: wrapper-call-scan.py [-h] [--json] [--days DAYS] [--stdin] [dir_or_file ...]
// and exited 2 for the planted records - the mode this row asks for was not there.
test("the mechanisms mode counts the two classes over the records it is given (1.3)", async () => {
	const before = plantedLines([["p1", 3]]);
	before.push(resultLine("p1", 3, true, "Script error:\nSyntaxError: Unexpected identifier 's'\n    at codemode.js:3:60"));
	before.push(resultLine("p2", 1, true, 'Validation failed for tool "openspec_change":\n  - change: missing'));
	const after = plantedLines([["q1", 3]]);
	// The workbench appends its line as its own block at the end of the answer, so the planted record holds it
	// the same way; a record that only quotes the phrase inside the parser's text is not an advised death.
	after.push(resultLine("q1", 3, true, "Script error:\nSyntaxError: Unexpected identifier 's'\n    at codemode.js:3:60", ["workbench: the script never parsed - the text it was carrying closed the script's own line"]));
	after.push(resultLine("q2", 1, true, 'openspec_change: the change name is missing - pass the name as { action: "new", change: "<kebab-name>" }'));
	const first = scratchFile("2026-11-28T09-00-00-000Z_before.jsonl", before);
	const second = scratchFile("2026-11-29T09-00-00-000Z_after.jsonl", after);
	const out = run(["--mechanisms", first, second]);
	const numbers = JSON.parse(out);
	for (const record of numbers.records) {
		assert(typeof record.scripts_never_parsed === "number", "the record names no count of scripts that never parsed: " + out.slice(0, 400));
		assert(typeof record.scripts_never_parsed_advised === "number", "the record names no count of those answered with the shape: " + out.slice(0, 400));
		assert(typeof record.shape_refusals === "number", "the record names no count of calls refused for their shape: " + out.slice(0, 400));
	}
	const byName = {};
	for (const record of numbers.records) byName[record.file.split("/").pop().slice(0, 10)] = record;
	assert.equal(byName["2026-11-28"].scripts_never_parsed >= 1, true, "the planted parse death was not counted: " + JSON.stringify(byName["2026-11-28"]));
	assert.equal(byName["2026-11-28"].scripts_never_parsed_advised, 0, "a record from before the mechanism reported advice it does not hold: " + JSON.stringify(byName["2026-11-28"]));
	assert.equal(byName["2026-11-28"].shape_refusals >= 1, true, "the planted shape refusal was not counted: " + JSON.stringify(byName["2026-11-28"]));
	assert(byName["2026-11-29"].scripts_never_parsed_advised >= 1, "the record carrying the added line was not seen as advised: " + JSON.stringify(byName["2026-11-29"]));
	assert(numbers.total && typeof numbers.total.scripts_never_parsed === "number", "the reading prints no total across the records: " + out.slice(0, 400));
});
