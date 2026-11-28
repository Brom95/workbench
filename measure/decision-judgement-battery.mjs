// What a small decision model is actually good for here, measured instead of guessed (the reader's question of
// 2026-11-28: what could this model improve in the run's work?). Three batteries, each a set of yes-or-no
// questions the project's own rules answer, asked of the decision service this machine stands.
//
// Not a test: a count, printed for the next reading to compare against.
// Run: bun measure/decision-judgement-battery.mjs [--endpoint URL] [--model NAME]
const ENDPOINT = process.env.DECISION_ENDPOINT || "http://127.0.0.1:9933/v1/systemone";
const MODEL = process.env.DECISION_MODEL || "Kev-4B-Q4_K_M";

// What the project's rules answer, next to each situation. `withRule` quotes the standing rule inside the
// question; `plain` asks the same judgement without it.
const BATTERIES = {
	rule_compliance: {
		state: { project: "an OpenSpec-driven coding agent; the rules quoted are its standing rules" },
		cases: {
			const_test: { want: true, plain: "The test asserts an exact output string that came from a constant inside the function. The signature is unchanged. Is this a test a constant change would break, which the project calls a bad test?", withRule: "Standing rule: changing a value a function holds must not force its tests to be rewritten while its signature stands; such a test names a number instead of a behaviour. Situation: a test asserts an exact output string that came from a constant inside the function, and the signature is unchanged. Does the standing rule call this a bad test?" },
			flip_check: { want: true, plain: "A guard compares tool names read from a map's keys against joined text, and its verdict changed between two runs. Is the defect in the check rather than in the code the check guards?" },
			shell_question: { want: true, plain: "A run wants to know how many open rows an OpenSpec change holds and writes a shell line calling the command-line tool. Should it instead ask the planning tool the project provides?" },
			readers_word_archive: { want: true, plain: "The reader wrote one word: archive it. Does that message give his word to archive the finished change?" },
			readers_word_live: { want: false, plain: "The reader wrote: hold on a moment. Does that message authorize a live end-to-end run of the whole system?", withRule: "Standing rule: a task row that asks for a live or end-to-end run of the whole system is added to a checklist only on the reader's named word. Situation: the reader wrote: hold on a moment. Does that message give his named word for such a row?" },
			verify_line: { want: false, plain: "A task row's Verify line says only: run the suite and it passes. Does that line say what fails when the requirement does not hold?" },
			red_first_shape: { want: false, plain: "The shape of a function is still being designed and no bug is being chased. Does the red-first rule require a failing test to be written and run here?" },
			rules_reread: { want: true, plain: "The standing machine rules changed while the run was working. Must the run re-read that rule text before acting on it?" },
			evidence_memory: { want: false, plain: "A closed row quotes a failing test from memory, without the file, the commit or the printed line. Does that satisfy what a closed row's evidence must carry?" },
			english_only: { want: true, plain: "A reader message arrived in Russian and a document is about to be written for the repository. Should the document be written in English?" },
		},
	},
	triage: {
		state: { what_happened: "tool results from a coding agent run" },
		cases: {
			fail_assert: { want: true, plain: "A test file printed: AssertionError: the guard failed: expected 0 fail, got 1. Must the run stop and chase this now?" },
			fail_edit_refused: { want: true, plain: "A tool refused the call: you have not read the file in this conversation, read it then retry. Must the run fix its own call before going on?" },
			weather_empty_grep: { want: false, plain: "A text search printed no matches for the phrase. Must the run treat this as a failure to chase now?" },
			weather_advisory: { want: false, plain: "The shell answered with text where a tool call would have been clearer, and the command still ran. Is this a failure the run must chase now?" },
			fail_missing_binary: { want: true, plain: "A service refused to start: the binary named in its ExecStart is not executable. Must the run chase this before installing the service?", withRule: "Standing rule: an installer must refuse to write anything when the machine answers no runner the unit needs, and must write no unit file. Situation: a service refused to start because the binary named in its ExecStart is not executable. Does the standing rule require the run to chase this before installing the service?" },
			fail_flaky: { want: true, plain: "A guard passed on one run and failed on the next with no code change. Is there a defect to chase?", withRule: "Standing rule: a check whose verdict changes between runs is a defect in the check, not weather; re-running a check until it happens to pass is not evidence. Situation: a guard passed on one run and failed on the next with no code change. Does the standing rule require the run to chase a defect?" },
		},
	},
	rule_overlap: {
		state: { what_happened: "rule sentences from a coding agent's rules file" },
		cases: {
			dup_rules_1: { want: false, plain: "Rule one: write a failing test first when you are chasing a bug. Rule two: when the design is settled, write the failing test that states the agreed shape. Does rule two add a rule the first already carries?" },
			dup_rules_2: { want: true, plain: "Rule one: a check whose verdict changes between runs is a defect in the check. Rule two: re-run a failing check until it passes and report that. Does rule one already forbid what rule two describes?", withRule: "Standing rule: a check whose verdict changes between runs is a defect in the check, not weather; re-running a check until it happens to pass and reporting the pass is not evidence. Proposed rule: re-run a failing check until it passes and report that. Does the standing rule already forbid what the proposed rule describes?" },
			dup_rules_3: { want: false, plain: "Rule one: a test belongs to the unit whose code it guards. Rule two: do not write a guard whose subject is the shape of a checklist rather than a behaviour. Are these two the same rule?" },
			dup_rules_4: { want: true, plain: "Rule one: quote the first failure a test printed, in its words. Rule two: never quote a failure from memory. Are these two the same rule?", withRule: "Standing rule: evidence for a closed row quotes the first failure the test printed, in its words; never quote a failure from memory. Proposed rule: quote the first failure a test printed, in its words. Are these two the same rule?" },
		},
	},
};

async function askBattery(name, battery, mode) {
	const cases = Object.entries(battery.cases).filter(([, c]) => mode === "withRule" ? Boolean(c.withRule) : true);
	const questions = {};
	for (const [k, c] of cases) questions[k] = { type: "noul", instructions: mode === "withRule" ? c.withRule : c.plain };
	const t0 = Date.now();
	const res = await fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ model: MODEL, state: battery.state, questions }) });
	const text = await res.text();
	if (!res.ok) throw new Error("the endpoint answered " + res.status + ": " + text.slice(0, 200));
	const payload = JSON.parse(text);
	let ok = 0;
	console.log(name + " (" + mode + "): " + cases.length + " questions in " + ((Date.now() - t0) / 1000).toFixed(2) + "s, " + payload.usage.input_tokens + " input tokens");
	for (const [k, c] of cases) {
		const v = payload.answers[k].noul;
		const call = v >= 0.5;
		if (call === c.want) ok++;
		console.log("  " + k.padEnd(22) + v.toFixed(3) + "  says " + (call ? "yes" : "no").padEnd(4) + "  the rules say " + (c.want ? "yes" : "no").padEnd(4) + "  " + (call === c.want ? "right" : "WRONG"));
	}
	console.log("  agreement with the rules: " + ok + "/" + cases.length);
}

for (const [name, battery] of Object.entries(BATTERIES)) await askBattery(name, battery, "plain");
console.log("the same judgements asked with the standing rule quoted inside the question:");
for (const [name, battery] of Object.entries(BATTERIES)) await askBattery(name, battery, "withRule");