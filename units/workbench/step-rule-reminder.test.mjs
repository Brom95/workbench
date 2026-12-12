// Row 2.1 of rules-are-kept-by-reminders-at-the-step: the rule reaches the run at the step the rule governs,
// and the action still happens. The reader's word of 2026-11-30, written into the machine's rules text: rules are
// established, tools are not restricted, and when a rule is not followed the search is for a way the agent does
// not forget it. The reminder is composed from the vocabulary rules-are-complied-with-and-reconciled-at-every-
// boundary row 1.2 wrote, so it names the rules of the rules text this run works under - never a list of all of
// them, and never the wording of a rule. The rules text here is planted in a scratch agent home; the live rules
// file of this machine is named nowhere in this file.
//
//   bun test units/workbench/step-rule-reminder.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ruleVocabularyOf, STEP_REMINDER_MARK, stepReminderOf } from "./kernel.js";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const NL2 = String.fromCharCode(10);
const CHANGE = "the-planted-change-of-row-2-1";
const RULES = [
"- **A planning record is written through the tool that records it.** Rows and artifacts of a change enter its checklist through the recording tool, not by hand over the file.",
"- **A research step reads beyond the checkout.** When a fact is not in the repository, the run searches the internet for it and names the engine it searched.",
"- **A rule about the workstation at night.** The workstation is switched off when nobody works at it.",
].join(NL2);
const TASKS = "# Tasks" + NL2 + NL2 + "## 1. A group" + NL2 + NL2 + "- [ ] 1.1 A row that wants closing" + NL2 + "  Verify: a planted test ran and said what it printed." + NL2;
const EVIDENCE = "Measured: the planted test ran and printed 2 pass 0 fail.";

function planted(options) {
	const o = options || {};
	const root = mkdtempSync(join(tmpdir(), "step-reminder-root-"));
	const agentHome = mkdtempSync(join(tmpdir(), "step-reminder-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "step-reminder-data-"));
	const change = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(change, "specs"), { recursive: true });
	writeFileSync(join(agentHome, "RULES.md"), o.rules === undefined ? RULES : o.rules);
	writeFileSync(join(root, "openspec", "projects.json"), JSON.stringify({ defaultStore: "root", stores: { root: { path: "." } } }, null, 2) + NL2);
	writeFileSync(join(change, "tasks.md"), TASKS);
	writeFileSync(join(change, "proposal.md"), "# Proposal: The planted change" + NL2 + NL2 + "## Why" + NL2 + NL2 + "A reason read off the checkout alone." + NL2 + NL2 + "## What Changes" + NL2 + NL2 + "- One planted row is worked." + NL2 + NL2 + "## Capabilities" + NL2 + NL2 + "### New Capabilities" + NL2 + NL2 + "- none." + NL2 + NL2 + "### Modified Capabilities" + NL2 + NL2 + "- planning-tools: a planted requirement is added." + NL2 + NL2 + "## Impact" + NL2 + NL2 + "- The planted files." + NL2);
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: CHANGE, tasks: {}, stages: { explore: { state: "approved", at: "2026-12-09", set_at: "2026-12-09T09:00:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" } } }) + NL2);
	const logs = [];
	const tools = buildTools(makeDeps({ agentHome: () => agentHome, cwd: () => root, dataHome: () => dataHome, log: (line) => logs.push(String(line)) }), makeWorkState());
	const named = (name) => { const tool = tools.filter((t) => t.name === name)[0]; assert(tool !== undefined, "no " + name + " tool was registered: " + tools.map((t) => t.name).join(", ")); return tool; };
	return { agentHome, change, close: named("openspec"), logs, root, work: named("openspec") };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

test("the vocabulary the change already carries answers what a step owes (2.1)", () => {
	const named = ruleVocabularyOf(RULES);
	assert(named.actions.includes("research-step"), "the planted research rule reached no action: " + JSON.stringify(named.actions));
	const owed = stepReminderOf(RULES, ["write-planning-record", "research-step"]);
	assert(owed.length > 0, "a step that writes a planning record was answered with no reminder entry: " + JSON.stringify(owed));
	assert(owed.every((entry) => entry.rule === undefined), "an owed entry carries a rule number: " + JSON.stringify(owed));
	const actions = owed.map((entry) => entry.action);
	assert(actions.includes("write-planning-record") && actions.includes("research-step"), "the actions the step performed are not named: " + JSON.stringify(actions));
	const text = owed.map((entry) => entry.action + ": " + entry.owes).join(" | ");
	assert(!/rule \d/.test(text), "the reminder names a rule by its number: " + text);
	assert(!text.includes("switched off") && !text.includes("the engine it searched"), "the reminder restates the wording of a rule: " + text);
});

test("a step no rule of the planted text governs is answered with nothing (2.1)", () => {
	const owed = stepReminderOf(RULES, ["shell-call"]);
	assert(owed.length === 0, "a shell step of a rules text that names no shell was reminded: " + JSON.stringify(owed));
});

test("the close of a row carries the reminder of the step it is (2.1)", async () => {
	const f = planted();
	const answer = await f.close.execute("close-1", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
	const text = bodyOf(answer);
	assert(text.includes(STEP_REMINDER_MARK), "the close of a planning record carried no step reminder: " + text.slice(0, 600));
	assert(/write-planning-record/.test(text), "the reminder does not name the action that governs writing a planning record: " + text.slice(0, 700));
	assert(/research-step/.test(text), "the reminder does not name the research action this change owes: " + text.slice(0, 700));
	assert(!/rule \d/.test(text), "the reminder names a rule by its number: " + text.slice(0, 700));
});

test("a change that paid the research reading is reminded of the research rule no longer (2.1)", async () => {
	const f = planted();
	await f.work.execute("note-1", { action: "note", change: CHANGE, row: "1.1", reason: "the explore reading beyond the checkout", notes: ["Read on 2026-11-30 through Yandex: how a model uses long contexts - https://arxiv.org/abs/2307.03172."] });
	const answer = await f.close.execute("close-2", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
	const text = bodyOf(answer);
	assert(/write-planning-record/.test(text), "the planning action reminder is gone: " + text.slice(0, 700));
	assert(/research-step/.test(text) === false, "the research action is named for a change that already paid it: " + text.slice(0, 700));
});

test("a rules text no step reaches leaves the close untouched (2.1)", async () => {
	const f = planted({ rules: "- **A rule about the workstation at night.** The workstation is switched off when nobody works at it." + NL2 });
	const answer = await f.close.execute("close-3", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
	const text = bodyOf(answer);
	assert(!text.includes(STEP_REMINDER_MARK), "a reminder was composed for a rule no action reaches: " + text.slice(0, 700));
	const tasks = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(tasks.includes("- [x] 1.1"), "the row was not ticked: " + tasks.slice(0, 300));
});

// Row 2.2: the reminder is a line with a price, and the price is named where the line is written.
function reminderLineOf(text) {
	const at = text.indexOf(STEP_REMINDER_MARK);
	assert(at !== -1, "no step reminder stands in the answer: " + text.slice(0, 600));
	const rest = text.slice(at);
	const end = rest.indexOf("\n");
	return (end === -1 ? rest : rest.slice(0, end)).trim();
}

// Row 5.1 of the-machine-stops-measuring-its-runs: the character bound over the reminder line left the code, so a
// group of rules reaches the run whole and nothing is dropped for length. The two 2.2 cases that measured the line
// against 800 characters went out with that bound; what stands here is what the line must carry.
test("a close names the action the rules govern and drops nothing for length (5.1)", async () => {
	const many = [];
	for (let i = 1; i <= 12; i += 1) {
		many.push("- **Rule " + i + " of the planning record stands beside the row it governs and says what the step pays.** A row of the checklist enters the change through the recording tool that writes it.");
	}
	const f = planted({ rules: many.join(NL2) + NL2 });
	const answer = await f.close.execute("every-rule-1", { action: "close", change: CHANGE, row: "1.1", evidence: EVIDENCE });
	const line = reminderLineOf(bodyOf(answer));
	assert(/write-planning-record/.test(line), "the reminder does not name the action the twelve rules govern: " + line.slice(0, 400));
	assert(!/rule \d/.test(line), "the reminder names a rule by its number: " + line.slice(0, 400));
	assert(!line.includes("character bound"), "the reminder cut itself for length and named the bound: " + line.slice(0, 400));
});


