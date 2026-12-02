// The watch over the live rules texts stands on the two rules files and on nothing else, it retires what the
// session holds of the file that moved, and it writes nothing into the conversation.
//
// The reader's word of 2026-12-01 (through the question tool, «Вернуть молчаливым») put the silent watch back; his
// word of 2026-12-02 is that it stands on exactly the two rules files - the home those files stand in is the agent
// home, and a watch over the home reacts to the machine's own state (settings.json and its .lock siblings, the
// model store, the run and poll records), which is what made every request of every run look like a rewrite.
//
// Red first (2026-12-01, against the extension as it stood after a-changed-rules-file-rebuilds-context-and-prompt):
// the fixture recorded no watch - the case named it «the session opened no watch on the live rules texts», and the
// two retirement cases failed with the request still carrying the text sent before the change.
//
//   bun test --timeout 30000 units/workbench/rules-watch-carries-no-message.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, machineRulesPathOf, default as activate } from "./index.ts";

const STAMP_SECONDS = 1577923200;
const OLD_MACHINE = "- **A machine rule that already stands.** Words a later run can verify. first";
const NEW_MACHINE = "- **A machine rule that was moved by hand.** Words a later run can verify.";
const OLD_READER = "- **A reader rule that already stands.** Words a later run can verify. first";
const NEW_READER = "- **A reader rule that was moved by hand.** Words a later run can verify.";

// Equal-length texts: the change has to be invisible to the file stamp, so that what is measured is the watch and
// not a size-and-time comparison happening to notice.
function sameLengthText(before, after) {
	const width = Math.max(before.length, after.length);
	return after + " ".repeat(width - after.length) + "\n";
}

function watchedMachine() {
	const root = mkdtempSync(join(tmpdir(), "rules-watch-root-"));
	const agentHome = mkdtempSync(join(tmpdir(), "rules-watch-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "rules-watch-data-"));
	const handlers = {};
	const logs = [];
	const watches = [];
	const deps = makeDeps({
		cwd: () => root,
		agentHome: () => agentHome,
		dataHome: () => dataHome,
		stateFile: join(dataHome, "state.json"),
		log: (line) => { logs.push(String(line)); },
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		watchFile: (path, onChange) => { watches.push({ path: String(path), onChange }); return { close: () => undefined }; },
	});
	const readerPath = liveRulesPathOf(deps);
	const machinePath = machineRulesPathOf(deps);
	writeFileSync(readerPath, OLD_READER + "\n");
	writeFileSync(machinePath, OLD_MACHINE + "\n");
	utimesSync(readerPath, STAMP_SECONDS, STAMP_SECONDS);
	utimesSync(machinePath, STAMP_SECONDS, STAMP_SECONDS);
	activate({ registerTool: () => undefined, on: (name, fn) => { (handlers[name] = handlers[name] || []).push(fn); } }, deps);
	const call = async (name, event, ctx) => {
		const entries = [];
		for (const h of handlers[name] || []) {
			const out = await h(event || {}, ctx || { cwd: root });
			if (out && Array.isArray(out.entries)) entries.push(...out.entries);
		}
		return entries;
	};
	const last = async (name, event, ctx) => {
		let answer = undefined;
		for (const h of handlers[name] || []) {
			const out = await h(event || {}, ctx || { cwd: root });
			if (out !== undefined) answer = out;
		}
		return answer;
	};
	const request = async (marker) => last("before_provider_request", { payload: { system: "front\n<machine_rules>\n" + OLD_MACHINE + "\n</machine_rules>\nback", messages: [{ role: "user", content: marker }] } }, { cwd: root });
	// The watch this session opened on one named rules text.
	const watchOf = (path) => {
		const own = watches.filter((watch) => watch.path === String(path));
		assert(own.length === 1, "the session opened " + own.length + " watches on " + path + ": " + JSON.stringify(watches.map((watch) => watch.path)));
		return own[0];
	};
	return {
		deps: deps, logs: logs, root: root, readerPath: readerPath, machinePath: machinePath, watches: watches,
		call: call, last: last, request: request, watchOf: watchOf,
		stampBack: (p) => { utimesSync(p, STAMP_SECONDS, STAMP_SECONDS); },
	};
}

function systemOf(answer) {
	return answer && typeof answer.system === "string" ? answer.system : "";
}

test("a session opens one watch per rules text, and no watch on anything else", async () => {
	const m = watchedMachine();
	await m.call("session_start", { reason: "startup" }, { cwd: m.root });
	const paths = m.watches.map((watch) => watch.path).sort();
	assert.deepEqual(paths, [m.readerPath, m.machinePath].sort(), "the watches this session opened are not the two rules files: " + JSON.stringify(paths));
	assert(dirname(m.readerPath) === dirname(m.machinePath), "the fixture split the two rules texts over two directories");
});

test("a change the file stamp cannot tell apart is retired by the watch - the machine rules text", async () => {
	const m = watchedMachine();
	await m.call("session_start", { reason: "startup" }, { cwd: m.root });
	const held = await m.request("before the change");
	assert(systemOf(held).includes("already stands"), "the first request was not met with the machine rules: " + systemOf(held).slice(0, 200));
	const before = statSync(m.machinePath);
	writeFileSync(m.machinePath, sameLengthText(OLD_MACHINE, NEW_MACHINE));
	m.stampBack(m.machinePath);
	const after = statSync(m.machinePath);
	assert(after.size === before.size && after.mtimeMs === before.mtimeMs, "the fixture did not make the change invisible to the stamp: " + JSON.stringify({ beforeSize: before.size, afterSize: after.size, beforeStamp: before.mtimeMs, afterStamp: after.mtimeMs }));
	m.watchOf(m.machinePath).onChange(basename(m.machinePath));
	const sent = systemOf(await m.request("after the change"));
	assert(sent.includes("moved by hand"), "the watch retired nothing: the next request still carries the machine rules as they were before the change: " + sent.slice(0, 300));
});

test("the watch standing on the reader's own text carries that text to the next request", async () => {
	const m = watchedMachine();
	await m.call("session_start", { reason: "startup" }, { cwd: m.root });
	await m.request("before the change");
	const before = statSync(m.readerPath);
	writeFileSync(m.readerPath, sameLengthText(OLD_READER, NEW_READER));
	m.stampBack(m.readerPath);
	const after = statSync(m.readerPath);
	assert(after.size === before.size && after.mtimeMs === before.mtimeMs, "the fixture did not make the change invisible to the stamp: " + JSON.stringify({ beforeSize: before.size, afterSize: after.size }));
	m.watchOf(m.readerPath).onChange(basename(m.readerPath));
	const sent = systemOf(await m.request("after the change"));
	assert(sent.includes("A reader rule that was moved by hand"), "the watch on the reader's text retired nothing: the next request carries no new reader text: " + sent.slice(0, 300));
});

test("retiring a reading writes nothing into the conversation", async () => {
	const m = watchedMachine();
	await m.call("session_start", { reason: "startup" }, { cwd: m.root });
	await m.request("before the change");
	m.watchOf(m.readerPath).onChange(basename(m.readerPath));
	const entries = await m.call("agent_before_settle", {}, { cwd: m.root });
	const rulesMessages = entries.filter((entry) => entry !== undefined && entry !== null && String(entry.customType || "").indexOf("rules") !== -1);
	assert.equal(rulesMessages.length, 0, "the watch wrote something about the change into the session: " + JSON.stringify(entries.map((e) => e && e.customType)).slice(0, 240));
});
