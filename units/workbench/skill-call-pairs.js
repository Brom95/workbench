// units/workbench/skill-call-pairs.js - the one named table pairing each skill of this machine with the calls its
// own procedure reaches for. Row 4.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills.
//
// The guard units/workbench/skill-bodies-name-their-calls.test.mjs reads every paired body against its row here:
// a body that does not name a call the table pairs with it fails and is named with the call it left out, and a row
// that pairs a skill with a call no session of this machine can write fails too. A skill whose procedure asks no
// call of this machine carries an empty list - the check answers it as paired with nothing.
//
// Why the table stands in code and not beside the installer's rule lists: it first stood in a markdown file under
// rules/, and units/workbench/rules-have-one-source.test.mjs refused it - that directory holds the two lists the
// installer writes from and no other text the machine could read as data. A table a check reads as data therefore
// stands in the code that reads it. It stands in this module rather than in the kernel module because
// units/workbench/kernel-boundary.test.mjs keeps the kernel clear of the verbs of the tools this unit produced.
export const SKILL_CALL_PAIRS = Object.freeze([
	{ skill: "build-the-skill-graph", calls: ["read", "bash"] },
	{ skill: "long-steps-go-to-the-background", calls: ["bg_start", "bg_status", "bg_take", "bg_stop"] },
	{ skill: "openspec-entry", calls: ["openspec"] },
	{ skill: "place-the-instruction", calls: ["agent_rules"] },
	{ skill: "research-and-analysis", calls: ["web_search", "web_fetch", "read", "grep", "bash", "python"] },
	{ skill: "review-a-change", calls: ["read", "grep", "bash", "python"] },
	{ skill: "review-agent-tools", calls: [] },
	{ skill: "review-agent-tool-description", calls: [] },
	{ skill: "review-agent-tool-measurement", calls: ["agent_files", "restart_host"] },
	{ skill: "test-driven", calls: ["read", "grep", "bash", "python"] },
	{ skill: "working-with-code", calls: [] },
]);

export function skillCallTableOf() {
	return SKILL_CALL_PAIRS.map((row) => ({ skill: String(row.skill), calls: (row.calls || []).map((call) => String(call)) }));
}
