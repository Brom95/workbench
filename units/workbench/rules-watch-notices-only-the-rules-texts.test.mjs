// What a step costs when the rules stand, and what the watch over the live rules texts stands on.
//
// The bug this file was written for (measured on this machine 2026-12-02, `journalctl --user` over 2026-12-02):
// the watch stood over the home of the rules texts, which is the agent home, and 307 `rules watch:` lines in one
// day named entries that hold no rule at all - settings.json and its .lock siblings, trust.json.lock,
// auth.json.lock, models-store.json.lock, pibot-runs.json and its .tmpNNNN-NN write siblings, pibot-poll.json.
// Every one of them retired the reading the session held; the next composition re-read the same bytes under a new
// `read=` moment; the marked block stopped matching the block the run's prompt carried; and
// `before_provider_request` rewrote the payload's system text. 54 rewrite lines in the same window, every one of
// them logging "no rule had moved since the last reading". A prompt rewritten per step is a prompt cache thrown
// away per step. The reader's word of 2026-12-02: the watch stands on the two rules files and on nothing more.
//
// Run: bun test --timeout 30000 units/workbench/rules-watch-notices-only-the-rules-texts.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { makeDeps, liveRulesPathOf, machineRulesPathOf, default as activate } from "./index.ts";

const READER_RULES = "- **A reader rule that stands.** Words a later run can verify.";
const MACHINE_RULES = "- **A machine rule that stands.** Words a later run can verify.";
const READER_MOVED = "- **A reader rule that moved.** Words a later run can verify.";

function wait(ms) {
	return new Promise((resolve) => { setTimeout(resolve, ms); });
}

// A fixture that hands its own watch (recorded, fired by hand) and one that lets the extension open real watches
// on real files, which is how the last case measures what the watch does not stand on.
function host({ realWatch = false } = {}) {
	const root = mkdtempSync(join(tmpdir(), "rules-watch-only-root-"));
	const agentHome = mkdtempSync(join(tmpdir(), "rules-watch-only-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "rules-watch-only-data-"));
	const handlers = {};
	const logs = [];
	const watches = [];
	writeFileSync(join(agentHome, "RULES.md"), READER_RULES + "\n");
	writeFileSync(join(agentHome, "MACHINE_RULES.md"), MACHINE_RULES + "\n");
	const deps = makeDeps({
		cwd: () => root,
		agentHome: () => agentHome,
		dataHome: () => dataHome,
		stateFile: join(dataHome, "state.json"),
		log: (line) => { logs.push(String(line)); },
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		...(realWatch ? {} : { watchFile: (path, onChange) => { watches.push({ path: String(path), onChange }); return { close: () => undefined }; } }),
	});
	const pi = {
		registerTool: () => undefined,
		on: (name, fn) => { (handlers[name] = handlers[name] || []).push(fn); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, deps);
	const fire = async (name, event) => {
		const out = [];
		for (const h of handlers[name] || []) out.push(await h(event || {}, { cwd: root }));
		return out;
	};
	const request = async (marker, system) => {
		let answer = undefined;
		for (const h of handlers["before_provider_request"] || []) {
			const out = await h({ payload: { messages: [{ role: "system", content: [{ type: "text", text: system }] }, { role: "user", content: marker }] } }, { cwd: root });
			if (out !== undefined) answer = out;
		}
		return answer;
	};
	const rewriteLines = () => logs.filter((line) => line.indexOf("was rewritten with the live rules text") !== -1);
	const watchLines = () => logs.filter((line) => line.indexOf("rules watch:") !== -1 && line.indexOf("watching") === -1);
	const watchOf = (path) => {
		const own = watches.filter((watch) => watch.path === String(path));
		assert(own.length === 1, "no watch of this session stands on " + path + ": " + JSON.stringify(watches.map((watch) => watch.path)));
		return own[0];
	};
	return {
		deps, logs, root, agentHome, watches, fire, request, rewriteLines, watchLines, watchOf,
		readerPath: liveRulesPathOf(deps), machinePath: machineRulesPathOf(deps),
	};
}

function systemOf(answer) {
	if (answer === undefined || answer === null) return "";
	if (typeof answer.system === "string") return answer.system;
	const messages = Array.isArray(answer.messages) ? answer.messages : [];
	const system = messages.find((m) => m && m.role === "system");
	if (!system) return "";
	if (typeof system.content === "string") return system.content;
	if (Array.isArray(system.content)) return system.content.map((part) => String((part && part.text) || "")).join("\n");
	return "";
}

// A run met with the standing text: the session opens, the prompt section is composed with the marked blocks in
// it, and every later request's system text is rebuilt from that same section.
async function opened(options) {
	const m = host(options);
	await m.fire("session_start", { reason: "startup" });
	const promptEvent = { type: "before_agent_start", prompt: "do the work", systemPromptOptions: { sections: { rules: "" }, contextFiles: [] } };
	await m.fire("before_agent_start", promptEvent);
	const standing = "front\n<rules>\n" + String(promptEvent.systemPromptOptions.sections.rules || "") + "\n</rules>\n<rules_check>\nback\n";
	assert(standing.includes("[[pi-workbench:rules"), "the run was not met with a marked rules block: " + standing.slice(0, 200));
	// Past the next millisecond: the moment a reading names is a millisecond stamp, so a case that asks what a
	// re-read of unchanged text costs has to stand where a new stamp would be a different moment.
	await wait(5);
	return { m, standing };
}

test("no step of a run pays a rewrite while the rules texts stand", async () => {
	const { m, standing } = await opened();
	for (let step = 2; step <= 8; step += 1) {
		const answer = await m.request("step " + String(step), standing);
		assert.equal(answer, undefined, "step " + String(step) + " was handed a rewritten payload with no rule moved: " + m.rewriteLines().join(" | ").slice(0, 300));
	}
	assert.equal(m.rewriteLines().length, 0, "the request guard rewrote the payload " + m.rewriteLines().length + " times with no rule moved: " + m.rewriteLines().join(" | ").slice(0, 400));
});

test("a watch event that finds the text unchanged pays no rewrite", async () => {
	const { m, standing } = await opened();
	// The file moved without its text moving - a save that rewrites the same bytes, or an editor touching it.
	const before = statSync(m.readerPath);
	writeFileSync(m.readerPath, READER_RULES + "\n");
	utimesSync(m.readerPath, before.atimeMs, 1577923200);
	assert(statSync(m.readerPath).mtimeMs !== before.mtimeMs, "the fixture did not move the file's stamp: " + JSON.stringify([before.mtimeMs, statSync(m.readerPath).mtimeMs]));
	m.watchOf(m.readerPath).onChange(basename(m.readerPath));
	m.watchOf(m.machinePath).onChange(basename(m.machinePath));
	const answer = await m.request("a step after the touch", standing);
	assert.equal(answer, undefined, "a re-read of unchanged text rewrote the request: " + m.rewriteLines().join(" | ").slice(0, 300));
});

test("a rules text that really moved is noticed and reaches the next request, once", async () => {
	const { m, standing } = await opened();
	writeFileSync(m.readerPath, READER_MOVED + "\n");
	utimesSync(m.readerPath, 1577923200, 1577923200);
	m.watchOf(m.readerPath).onChange(basename(m.readerPath));
	const answer = await m.request("a step after the move", standing);
	const sent = systemOf(answer);
	assert(sent.includes("A reader rule that moved"), "the moved rule did not reach the request: " + sent.slice(0, 300));
	assert.equal(m.rewriteLines().length, 1, "the move was not rewritten exactly once: " + m.rewriteLines().join(" | ").slice(0, 300));
	// Once, not again at the next step: the next request carries what that rewrite put there.
	const again = await m.request("the step after that", sent);
	assert.equal(again, undefined, "the same rules text was rewritten again for the next step: " + m.rewriteLines().join(" | ").slice(0, 300));
});

// The case the reader asked for, measured with real watches over real files: the state the machine keeps in the
// same home as its rules moves between the steps of a run, and it is none of the watch's business.
test("the watch stands on the two rules files and on nothing else in their home", async () => {
	const { m, standing } = await opened({ realWatch: true });
	for (const entry of ["settings.json", "settings.json.lock", "trust.json.lock", "models-store.json.lock", "pibot-runs.json", "pibot-poll.json", "sessions-state.json"]) {
		writeFileSync(join(m.agentHome, entry), JSON.stringify({ moved: entry }));
	}
	await wait(150);
	assert.equal(m.watchLines().length, 0, "the watch noticed files that hold no rule: " + m.watchLines().join(" | ").slice(0, 400));
	for (let step = 2; step <= 4; step += 1) {
		const answer = await m.request("step " + String(step), standing);
		assert.equal(answer, undefined, "a step was rewritten after the machine wrote its own state beside the rules: " + m.rewriteLines().join(" | ").slice(0, 300));
	}
	// And what the watch does stand on is noticed: the rules text itself, rewritten by hand.
	writeFileSync(m.readerPath, READER_MOVED + "\n");
	await wait(150);
	assert(m.watchLines().length >= 1, "the watch noticed the machine's own state and not the rules file it stands on: " + m.logs.slice(-6).join(" | ").slice(0, 400));
	const sent = systemOf(await m.request("a step after the manual edit", standing));
	assert(sent.includes("A reader rule that moved"), "a hand-written rule did not reach the next request: " + sent.slice(0, 300));
	await m.fire("session_shutdown", {});
});
