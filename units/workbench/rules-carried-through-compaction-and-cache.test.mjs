// Rows 1.3 and 1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: a block that no longer matches the
// held reading is not kept to save a prompt cache (the reader's word of 2026-11-29, 15:52), and the marked block is
// carried through a compaction (docs/extensions.md, session_before_compact / session_compact).
//
// Rows 1.1-1.3 of compaction-leaves-the-summary-to-its-writer, on the reading of 2026-12-11: the extension offers no
// compaction summary of its own - the summary stands as its writer wrote it, whether pi's summariser or a compaction
// extension such as pi-vcc - because its stub won every compaction scanned on this machine and replaced the writer's
// summary with a chain of copies of the block.
//
// Red first: at commit b381b53 the extension subscribes neither cache_warming_decision nor session_before_compact,
// so a compaction leaves no rules block behind and a warming decision about a stale prompt is never answered.
//
// Run: bun test units/workbench/rules-carried-through-compaction-and-cache.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const MARK_OPEN = "[[pi-workbench:rules";

function host() {
	const handlers = {};
	const logs = [];
	const watches = [];
	const sent = [];
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-rules-compact-"));
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-rules-compact-agent-"));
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
		watchFile: (path, onChange) => { watches.push({ path: String(path), onChange }); return { close: () => undefined }; },
	});
	const live = liveRulesPathOf(deps);
	mkdirSync(dirname(live), { recursive: true });
	writeFileSync(live, "1. **A rule the fixture writes.** The words a later run can verify.\n\n2. **A rule that moved mid-run is named to the run.**\n");
	activate(pi, deps);
	const fire = async (name, event, ctx) => {
		const results = [];
		for (const h of handlers[name] || []) {
			const out = await h(event || {}, ctx || { cwd: SOURCE_ROOT, pi: { sendMessage: (message, options) => sent.push({ message, options }) } });
			results.push(out);
		}
		return results;
	};
	const moveOneRule = () => {
		writeFileSync(live, readFileSync(live, "utf8").replace(/\s+$/, "") + "\n\n3. **A rule written while the run was going.**\n");
		const own = watches.filter((watch) => watch.path === live);
		assert.equal(own.length, 1, "no watch stands on the rules file " + live + ": " + JSON.stringify(watches.map((watch) => watch.path)));
		own[0].onChange(basename(live));
	};
	return { handlers, logs, watches, sent, deps, live, fire, moveOneRule };
}

test("a warming decision about a prompt whose rules moved is answered with a stop", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("before_agent_start", { type: "before_agent_start", messageType: "user", prompt: "go", systemPrompt: "", systemPromptOptions: { sections: {}, contextFiles: [] } }, { cwd: SOURCE_ROOT });
	const warmBefore = await f.fire("cache_warming_decision", { type: "cache_warming_decision", action: "warm", warmCost: 100, missCost: 200, continuationProbability: 0.9 });
	assert(warmBefore.every((out) => out === undefined), "the extension overrode a warming decision while nothing had moved: " + JSON.stringify(warmBefore));
	f.moveOneRule();
	const stopped = (await f.fire("cache_warming_decision", { type: "cache_warming_decision", action: "warm", warmCost: 100, missCost: 200, continuationProbability: 0.9 })).find((out) => out && out.action);
	assert(stopped && stopped.action === "stop", "a warming decision about a prompt whose rules text had moved was answered with " + JSON.stringify(stopped) + "; the reader's word is that an invalidated cache is the right cost");
});

test("the extension answers a compaction with nothing, and the summary stands as its writer wrote it", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("before_agent_start", { type: "before_agent_start", messageType: "user", prompt: "go", systemPrompt: "", systemPromptOptions: { sections: { machine_rules: "AN OLD RULE TEXT" }, contextFiles: [] } }, { cwd: SOURCE_ROOT });
	const preparation = {
		firstKeptEntryId: "kept-entry-1",
		messagesToSummarize: [{ role: "user", content: "one" }, { role: "assistant", content: "two" }],
		turnPrefixMessages: [],
		isSplitTurn: false,
		tokensBefore: 31000,
		previousSummary: "The earlier compaction remembered this.",
		fileOps: {},
	};
	const answers = await f.fire("session_before_compact", { type: "session_before_compact", preparation, branchEntries: [], reason: "threshold", willRetry: false }, { cwd: SOURCE_ROOT });
	const offered = answers.find((answer) => answer && answer.compaction);
	assert(!offered, "the extension still offers a compaction summary of its own, which replaces the writer's summary: " + String((offered && offered.compaction && offered.compaction.summary) || "").slice(0, 200));
	assert(answers.every((answer) => answer === undefined), "a handler answered the compaction hook with something other than nothing: " + JSON.stringify(answers).slice(0, 200));
});

test("a summary pi wrote is followed by the block as its own entry", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("session_compact", { type: "session_compact", compactionEntry: { summary: "pi's own summary", fromExtension: false }, fromExtension: false, reason: "manual", willRetry: false }, { cwd: SOURCE_ROOT, pi: { sendMessage: (message, options) => f.sent.push({ message, options }) } });
	const carried = f.sent.find((entry) => String((entry.message && entry.message.content) || "").includes(MARK_OPEN));
	assert(carried, "a compaction summary the extension did not write left the run with no rules block: " + JSON.stringify(f.sent).slice(0, 200));
	assert(String(carried.message.customType || "").length > 0, "the injected entry names no customType of its own");
	assert(carried.options && carried.options.triggerTurn === false, "the entry was injected in a way that starts a run: " + JSON.stringify(carried.options));
});

test("a summary an extension wrote without the block is followed by the block as its own entry", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("session_compact", { type: "session_compact", compactionEntry: { summary: "[Files And Changes] the writer's own sections, with no rules in it" }, fromExtension: true, reason: "threshold", willRetry: false }, { cwd: SOURCE_ROOT, pi: { sendMessage: (message, options) => f.sent.push({ message, options }) } });
	const carried = f.sent.find((entry) => String((entry.message && entry.message.content) || "").includes(MARK_OPEN));
	assert(carried, "a compaction summary an extension wrote left the run with no rules block: " + JSON.stringify(f.sent).slice(0, 200));
	assert(String(carried.message.customType || "").length > 0, "the injected entry names no customType of its own");
	assert(carried.options && carried.options.triggerTurn === false, "the entry was injected in a way that starts a run: " + JSON.stringify(carried.options));
});

test("a summary that already carries the block is met with nothing", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const standing = MARK_OPEN + " file=" + f.live + " read=2026-12-11T00:00:00.000Z]]\n- **A rule that already stands.** Words a later run can verify.\n[[/pi-workbench:rules]]";
	await f.fire("session_compact", { type: "session_compact", compactionEntry: { summary: "the writer's summary, and " + standing }, fromExtension: true, reason: "threshold", willRetry: false }, { cwd: SOURCE_ROOT, pi: { sendMessage: (message, options) => f.sent.push({ message, options }) } });
	assert.equal(f.sent.length, 0, "a second copy of the block was injected after a summary that already carries it: " + JSON.stringify(f.sent).slice(0, 200));
});
