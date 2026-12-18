// Row 1 of the-standing-text-says-the-run-does-not-see-all-tools, under the reader's word of 2026-12-12:
// «the agent must be told that it does not see all the tools» - the reader saw a run refuse an internet
// search because it did not search for the tool. The composed greeting names the finding route, but it
// nowhere states that the tools the session was shown are not all the tools the machine carries, so the run
// reads absence from its own list as absence of the tool and refuses.
//
// Run: bun test --timeout 30000 units/workbench/standing-text-says-the-session-does-not-see-all-tools.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { callShapePartOf } from "./standing-prompt.js";

test("the composed greeting states the session's tool list is not the whole surface of the machine", () => {
	const text = callShapePartOf();
	const absent = [];
	if (!text.includes("are not all the tools the machine carries")) {
		absent.push("the line stating the tools the session was shown are not all the tools the machine carries");
	}
	if (!text.includes("before any refusal")) {
		absent.push("the line stating a tool missing from the session's list is searched for through the finding answer before any refusal");
	}
	assert.equal(absent.length, 0, "the composed standing text names no such line: " + absent.join(" | ") + " | text: " + text);
});
