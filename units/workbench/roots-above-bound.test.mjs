// The test of row 1.2 of the-roots-above-a-session-are-named-within-a-bound.
//
// A coding agent started in /tmp was greeted with 39156 OpenSpec root names and its first model
// request was refused for exceeding the context window (measured 2026-11-28). The naming of the roots
// above a session carries a bound: the reading sorts roots by directory name, so the first twenty of
// that order are named and the rest is stated as a count.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ROOT_NAMING_BOUND, briefingRootsLine, namedRootsOf, rootsAboveAnswer } from "./index.ts";
import core from "./openspec-core.js";

function roots(count) {
  const out = [];
  for (let index = 0; index < count; index += 1) {
    out.push({ id: "root-" + String(index).padStart(4, "0"), changes: 1, open: index % 5, total: 10 });
  }
  return out;
}

test("TestTheRootsAboveACallAreNamedWithinTheBound", () => {
  const answer = rootsAboveAnswer(roots(3000));
  assert(answer.indexOf("root-0019") >= 0, `the first of the sorted order is named: ${answer.slice(0, 120)}`);
  assert(answer.indexOf("root-0020") < 0, `nothing past the bound of ${ROOT_NAMING_BOUND} is named: ${answer.slice(0, 200)}`);
  assert(/2980/.test(answer), `the count of the rest is stated: ${answer.slice(-160)}`);
  assert(answer.length < 4000, `the refusal a call gets stays short: ${answer.length} characters`);
  assert(/openspec_project/.test(answer), `the answer names the call that lists every root: ${answer.slice(-160)}`);
});

test("TestAFewRootsAreStillNamedInFull", () => {
  const answer = rootsAboveAnswer(roots(2));
  assert(answer.indexOf("root-0000") >= 0 && answer.indexOf("root-0001") >= 0, `both roots of a small directory are named: ${answer}`);
  assert(/ 2 of its sub-directories/.test(answer), `the total is still the real total: ${answer}`);
});

test("TestTheGreetingLineAboveRootsCarriesTheSameBound", () => {
  const line = briefingRootsLine(roots(39156));
  const named = namedRootsOf(roots(39156));
  assert(named.named.length === ROOT_NAMING_BOUND, `the greeting names at most the bound: ${named.named.length}`);
  assert(named.rest === 39136, `and states how many more stand there: ${named.rest}`);
  assert(line.length < 4000, `the line stays under its bound: ${line.length} characters`);
});

test("TestTheGreetingTextAboveManyRootsCarriesTheBound", () => {
  const text = core.rootsAboveBriefingText({ dir: "/tmp", roots: roots(3000) });
  assert(text.indexOf("root-0019") >= 0, `the first of the sorted order is named: ${text.slice(0, 160)}`);
  assert(text.indexOf("root-0020") < 0, `nothing past the bound of ${ROOT_NAMING_BOUND} stands in the greeting: ${text.slice(0, 200)}`);
  assert(/2980/.test(text), `the greeting states how many more roots stand there: ${text.slice(-200)}`);
  assert(text.length < 4000, `the greeting a session is handed stays short: ${text.length} characters`);
});
