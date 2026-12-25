// The vocabulary of a run's steps and the reminder a step owes. The rules are planted here and nowhere else;
// the machine's own rules file is named nowhere in this file.
//
//   bun test units/workbench/step-rule-reminder.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { ruleVocabularyOf, stepReminderOf } from "./kernel.js";

const RULES = [
"- **An edit follows a read.** The file is read before it is edited.",
"- **A research step reads beyond the checkout.** When a fact is not in the repository, the run searches the internet for it and names the engine it searched.",
"- **A rule about the workstation at night.** The workstation is switched off when nobody works at it.",
].join("\n");

test("the vocabulary the change already carries answers what a step owes", () => {
const named = ruleVocabularyOf(RULES);
assert(named.actions.includes("research-step"), "the planted research rule reached no action: " + JSON.stringify(named.actions));
const owed = stepReminderOf(RULES, ["edit-file", "research-step"]);
assert(owed.length > 0, "a step that edits or researches was answered with no reminder entry: " + JSON.stringify(owed));
assert(owed.every((entry) => entry.rule === undefined), "an owed entry carries a rule number: " + JSON.stringify(owed));
const actions = owed.map((entry) => entry.action);
assert(actions.includes("edit-file") && actions.includes("research-step"), "the actions the step performed are not named: " + JSON.stringify(actions));
const text = owed.map((entry) => entry.action + ": " + entry.owes).join(" | ");
assert(!/rule \d/.test(text), "the reminder names a rule by its number: " + text);
assert(!text.includes("switched off") && !text.includes("the engine it searched"), "the reminder restates the wording of a rule: " + text);
});

test("a step no rule of the planted text governs is answered with nothing", () => {
const owed = stepReminderOf(RULES, ["shell-call"]);
assert(owed.length === 0, "a shell step of a rules text that names no shell was reminded: " + JSON.stringify(owed));
});
