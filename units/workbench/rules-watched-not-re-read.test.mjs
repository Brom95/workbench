// Row 1.2 of the-standing-rules-are-watched-not-re-read-every-run: the reader's word of 2026-11-28 is that the
// rules text does not have to be re-read at every composition - a watcher can stand on the file instead. A watcher
// may only live as long as a session does: pi's own extension documentation forbids starting background resources
// from the factory (docs/extensions.md, line 254), and pi's footer provider carries the comment that a watch on a
// file stops working after the inode changes (dist/core/footer-data-provider.js:288), so what is watched is the
// home of the live rules text, filtered to the file this unit owns.
//
// Run: bun test units/workbench/rules-watched-not-re-read.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, markedRulesBlock, rulesReading, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

function host(overrides) {
	const handlers = {};
	const logs = [];
	const watches = [];
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-rules-watch-"));
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-rules-agent-home-"));
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		watchHome: (dir, onChange) => {
			const record = { dir: String(dir), onChange, openedAt: watches.length, closed: false };
			watches.push(record);
			return { close: () => { record.closed = true; } };
		},
		...(overrides || {}),
	});
	// The machine's rules are written by the machine, not shipped to it: a fixture machine writes its own rules file.
	writeFileSync(liveRulesPathOf(deps), Array.from({ length: 8 }, (_unused, index) => String(index + 1) + ". **Rule " + String(index + 1) + " states something a run checks.** " + "How a run behaves when it meets this case, in words a later run can verify. ".repeat(11)).join("\n\n") + "\n\n12. **A question the reader asks is answered before the work goes on.** The run stops its tool calls, says what it paused in the middle of, answers, and only then resumes.\n");
	activate(pi, deps);
	return { handlers, logs, watches, deps, live: liveRulesPathOf(deps), fire: async (name, event, ctx) => { for (const h of handlers[name] || []) await h(event || {}, ctx || {}); } };
}

test("the factory that starts no session opens no watcher", () => {
	const f = host();
	assert(f.watches.length === 0, "activating the extension opened " + f.watches.length + " watchers before any session started: " + f.watches.map((w) => w.dir).join(", "));
});

test("a session start opens one watch over the home of the live rules text, and its shutdown closes it", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	assert(f.watches.length === 1, "a session start opened " + f.watches.length + " watches over the rules home, want exactly one: " + f.watches.map((w) => w.dir).join(", "));
	assert(f.watches[0].dir === dirname(f.live), "the watch stands at " + f.watches[0].dir + ", not at the home of the live rules text " + dirname(f.live));
	await f.fire("session_start", { reason: "resume" }, { cwd: SOURCE_ROOT });
	assert(f.watches.length === 1, "a second session in the same process opened a second watch: " + f.watches.length);
	await f.fire("session_shutdown", { reason: "quit" }, { cwd: SOURCE_ROOT });
	const open = f.watches.filter((w) => !w.closed);
	assert(open.length === 0, "the session ended and left " + open.length + " watches standing: " + open.map((w) => w.dir).join(", "));
});


// Row 1.3: a rule that moved while the agent was working has to reach that run, not the next one. pi patches a
// changed section only at a run boundary (docs/extensions.md, systemPromptOptions.sections), so the notice rides
// the settle boundary as one custom message naming the rules that moved - and nothing rides it when nothing moved.
test("a rule that changed mid-run reaches the run that was already going in its own words, once", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const before = rulesReading(f.deps);
	assert(before.text.includes("A question the reader asks is answered before the work goes on"), "the ground this test measures against does not carry the pause rule to begin with: " + before.text.slice(0, 200));
	mkdirSync(dirname(f.live), { recursive: true });
	writeFileSync(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n13. **A rule that moved mid-run is named to the run.**\n");
	f.watches[0].onChange(basename(f.live));
	const notices = async () => {
		const found = [];
		for (const h of f.handlers["agent_before_settle"] || []) {
			const out = await h({ entries: [] }, { cwd: SOURCE_ROOT });
			for (const entry of (out && out.entries) || []) {
				if (String((entry && entry.customType) || "") === "workbench-rules-changed") found.push(entry);
			}
		}
		return found;
	};
	const first = await notices();
	assert(first.length === 1, "the settle boundary carried " + first.length + " messages about the rules, want exactly one");
	const content = String(first[0].content || "");
	console.log("mid-run notice: " + content.slice(0, 200));
	assert(content.includes("13"), "the notice did not name the rule that moved: " + content.slice(0, 200));
	assert(content.includes("A rule that moved mid-run is named to the run."), "the notice did not carry the moved rule as it now stands: " + content.slice(0, 300));
	assert(!/re-read|read the rules file/i.test(content), "the notice sends the run to the rules file instead of handing it the rule: " + content.slice(0, 300));
	const twice = await notices();
	assert(twice.length === 0, "the same rule change was reported twice to the same run: " + String(twice[0] && twice[0].content).slice(0, 120));
});

// Row 1.2 of a-moved-rule-is-handed-to-the-run-in-its-own-words: what moved in one run arrives once each, in the
// order the numbers stand, and a rule that left the text is named as gone rather than quoted as standing.
test("rules that moved before one settle arrive once each, in the order their numbers stand", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	mkdirSync(dirname(f.live), { recursive: true });
	const ground = readFileSync(f.live, "utf8").replace(/\s+$/, "");
	writeFileSync(f.live, ground + "\n\n13. **A new rule arrived in this run.**\n\n14. **Another new rule arrived in this run.**\n");
	f.watches[0].onChange(basename(f.live));
	const out = [];
	for (const h of f.handlers["agent_before_settle"] || []) {
		const r = await h({ entries: [] }, { cwd: SOURCE_ROOT });
		for (const entry of (r && r.entries) || []) {
			if (String((entry && entry.customType) || "") === "workbench-rules-changed") out.push(String(entry.content || ""));
		}
	}
	assert(out.length === 1, "the settle boundary carried " + out.length + " messages about three rules that moved, want one");
	const content = out[0];
	assert(content.includes("A new rule arrived in this run."), "the first moved rule is not carried as it stands: " + content.slice(0, 300));
	assert(content.includes("Another new rule arrived in this run."), "the second moved rule is not carried as it stands: " + content.slice(0, 300));
	assert(content.indexOf("A new rule arrived in this run.") < content.indexOf("Another new rule arrived in this run."), "the moved rules arrived out of the order their numbers stand: " + content.slice(0, 300));
});

// The case the first cut of this row broke: a rules text with no numbered entry moved at all. The numbered
// comparison finds nothing, and the lines that moved are the only news there is.
test("text that moves outside any numbered entry is carried as the lines that moved", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	mkdirSync(dirname(f.live), { recursive: true });
	writeFileSync(f.live, "Rules:\n- A rule written without a number, standing on its own.\n");
	f.watches[0].onChange(basename(f.live));
	const found = [];
	for (const h of f.handlers["agent_before_settle"] || []) {
		const out = await h({ entries: [] }, { cwd: SOURCE_ROOT });
		for (const entry of (out && out.entries) || []) {
			if (String((entry && entry.customType) || "") === "workbench-rules-changed") found.push(String(entry.content || ""));
		}
	}
	assert(found.length === 1, "an unnumbered rules text moved and the run was handed " + found.length + " messages about it, want one");
	const content = found[0];
	console.log("unnumbered notice: " + content.slice(0, 200));
	assert(content.includes("A rule written without a number, standing on its own."), "the lines that moved are not carried as they stand: " + content.slice(0, 300));
	assert(!/re-read|read the rules file/i.test(content), "the notice sends the run to the rules file instead of handing it the text: " + content.slice(0, 300));
});

test("a run whose rules text never changed is told nothing about the rules", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const first = rulesReading(f.deps);
	const second = rulesReading(f.deps);
	assert(first.text === second.text, "the rules text moved between two compositions with nothing written: the test's own ground is wrong");
	const found = [];
	for (const h of f.handlers["agent_before_settle"] || []) {
		const out = await h({ entries: [] }, { cwd: SOURCE_ROOT });
		for (const entry of (out && out.entries) || []) {
			if (String((entry && entry.customType) || "") === "workbench-rules-changed") found.push(entry);
		}
	}
	assert(found.length === 0, "a run was told about a rules change that did not happen: " + String(found[0] && found[0].content).slice(0, 160));
});


// Row 1.5 of the-standing-rules-are-watched-not-re-read-every-run, on the reader's word of 2026-11-27: the ability
// he wants is to change the agent's operating rules and see them working in the same run. A message at the settle
// boundary tells the agent about the change; what puts it to work is the request the agent is about to send. pi
// exposes that request (docs/extensions.md, before_provider_request: "Can inspect or replace the payload") and a
// run's system text is one text built from named sections (dist/core/messages.js buildSystemPrompt), so the patch
// is surgical: the machine_rules block of the payload's system text, and nothing else.
function requestPayload(rulesText) {
	return {
		model: "a-model",
		messages: [
			{ role: "system", content: "<identity>\nThe assistant is at work.\n</identity>\n\n<machine_rules>\n" + rulesText + "\n</machine_rules>\n\n<environment>\nThe working directory is here.\n</environment>" },
			{ role: "user", content: "carry on" },
		],
	};
}

function systemTextOf(payload) {
	const message = ((payload && payload.messages) || []).find((m) => m && m.role === "system");
	return String((message && message.content) || "");
}

test("a rule written while the agent is working stands in the request that agent is about to send", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const before = rulesReading(f.deps).text;
	const payload = requestPayload(before);
	mkdirSync(dirname(f.live), { recursive: true });
	writeFileSync(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n13. **A watched rule is in the next request.**\n");
	f.watches[0].onChange(basename(f.live));
	// pi's own reading of the hook: the value a handler returns is the payload the provider is sent.
	const sent = await sentByPiRunner(f.handlers["before_provider_request"] || [], payload);
	const systemText = systemTextOf(sent);
	console.log("system text of the request the run would send: " + systemText.length + " characters");
	assert(systemText.includes("A watched rule is in the next request"), "the request the running agent was about to send carried no new rule: " + systemText.slice(0, 200));
	assert(systemText.includes("The assistant is at work.") && systemText.includes("The working directory is here."), "the patch took the rule by cutting the sections standing beside it: " + systemText.slice(0, 200));
	// Row 1.1 of the-standing-rules-stand-in-every-request-the-run-sends: the held rules text is not a once-per-change
	// patch. A request that arrives with no rules in its system text is answered from the held reading as well - the
	// reader's word of 2026-11-29 is that the rules are always in the context a run works in.
	const repeated = await sentByPiRunner(f.handlers["before_provider_request"] || [], requestPayload(before));
	assert(systemTextOf(repeated).includes("A watched rule is in the next request"), "a second request arrived with no rules in its system text and the extension left it that way: " + systemTextOf(repeated).slice(0, 200));
});

// Row 1.2 of moved-rules-reach-the-request-a-run-actually-sends: a reading of a live session showed that a probe
// standing on this same hook sees the payload before the rewrite does, so the proof that the moved text stands in
// the instructions has to come from the rewrite line itself.
test("the rewrite line names the instruction text it changed and says the moved text stands in it", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const before = rulesReading(f.deps).text;
	const payload = requestPayload(before);
	mkdirSync(dirname(f.live), { recursive: true });
	writeFileSync(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n13. **A watched rule is named in the rewrite line.**\n");
	f.watches[0].onChange(basename(f.live));
	await sentByPiRunner(f.handlers["before_provider_request"] || [], payload);
	const line = (f.logs.filter((entry) => /rewritten with the live rules text/.test(String(entry)))[0]) || "";
	console.log("rewrite line: " + line);
	assert(/instruction text \d+ -> \d+ characters/.test(line), "the rewrite line does not name the instruction text before and after: " + line.slice(0, 300));
	assert(/it now carries the moved text/.test(line), "the rewrite line does not say the moved text stands in the instructions: " + line.slice(0, 300));
});
test("a request whose rules never changed is sent exactly as it was composed", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	// Row 1.1 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: the request a run is met with already
	// carries the marked block, because the section is written when the prompt is assembled. The payload this case
	// hands the guard is composed the way pi composes it now - the marked block, not the bare rules text - and the
	// promise the case guards is unchanged: nothing is rewritten when no rule moved.
	const met = requestPayload(markedRulesBlock(f.deps));
	const payload = await sentByPiRunner(f.handlers["before_provider_request"] || [], requestPayload(markedRulesBlock(f.deps)));
	const original = systemTextOf(met);
	assert(systemTextOf(payload) === original, "a request was rewritten although no rule was written: " + systemTextOf(payload).slice(0, 160));
});

test("a rule written while the session runs reaches the next composition through the watch", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const first = rulesReading(f.deps);
	assert(first.text.length > 3000, "the composition carried " + first.text.length + " characters of rules, too little to be the machine rules");
	mkdirSync(dirname(f.live), { recursive: true });
	writeFileSync(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n12. **A watched rule reaches the next composition.**\n");
	f.watches[0].onChange(basename(f.live));
	const after = rulesReading(f.deps);
	assert(after.text.includes("A watched rule reaches the next composition"), "the composition after the watched write carried no new rule: " + after.text.slice(-200));
	const lines = f.logs.filter((l) => l.includes("rules watch"));
	assert(lines.length > 0, "nothing in the log says the rules watch moved: " + f.logs.slice(-4).join(" | "));
});

// Row 2.1 of a-rules-rewrite-hands-back-a-wrapper-not-a-request: this guard reads the handler's answer the way
// pi's runner reads it. dist/core/extensions/runner.js, emitBeforeProviderRequest: the value a handler returns is
// assigned AS the payload (currentPayload = handlerResult), and docs/extensions.md says that returning any other
// value replaces the payload for later handlers and for the actual request. Measured on this machine: four runs
// ended with the provider answering that the request carried no messages - 2026-11-27 17:12:07, 17:17:26, 17:22:06
// and 2026-11-28 01:38:48 - each in the same second as the journal line naming the rewrite.
async function sentByPiRunner(handlers, payload) {
	let current = payload;
	for (const handler of handlers) {
		const out = await handler({ type: "before_provider_request", payload: current }, { cwd: SOURCE_ROOT });
		if (out !== undefined) current = out;
	}
	return current;
}

test("what the rules rewrite hands back is a request the provider can read, not a wrapper around one", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const payload = requestPayload(rulesReading(f.deps).text);
	mkdirSync(dirname(f.live), { recursive: true });
	writeFileSync(f.live, readFileSync(f.live, "utf8").replace(/\s+$/, "") + "\n\n14. **A rewritten request is still one request.**\n");
	f.watches[0].onChange(basename(f.live));
	const sent = await sentByPiRunner(f.handlers["before_provider_request"] || [], payload);
	assert(Array.isArray(sent && sent.messages) && sent.messages.length > 0,
		"the value the rewrite hands pi is not a request it can send: it carries no messages list of its own, and the fields it does carry are " + Object.keys(sent || {}).join(", ") + " - which is what the provider answers 400 for");
	assert(sent.model === "a-model", "the value the rewrite hands pi lost the model the request arrived with: " + JSON.stringify(Object.keys(sent)).slice(0, 200));
	const text = systemTextOf(sent);
	assert(text.includes("A rewritten request is still one request"), "the rewritten request carried no new rule: " + text.slice(0, 200));
	assert(text.includes("The assistant is at work.") && text.includes("The working directory is here."), "the rewrite took the rule by cutting the sections standing beside it: " + text.slice(0, 200));
});
