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
  assert(/openspec .*stores|action stores/.test(answer), `the answer names the call that lists every root: ${answer.slice(-160)}`);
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

// The tests of rows 1.1-1.4 of the-greeting-names-each-root-by-its-path. Measured 2026-12-03: a session
// started at <workspace>/pibot_project was greeted with 13 OpenSpec roots named by
// directory name only, and the longest of those names stood 132 characters deep under /tmp. A name on its own
// does not say which directory a repository is: the greeting carries the path of each root it names.
// A directory path as deep as the deepest one this machine's own tree carries (measured 2026-12-03: 69
// characters to the directory of a root).
const DEEP = "/srv/work/roots/" + "nested-directory-".repeat(4);
const SHORT = "/srv/work/roots/";

function rooted(count) {
  const out = [];
  for (let index = 0; index < count; index += 1) {
    const name = "root-" + String(index).padStart(4, "0");
    out.push({ id: name, root: DEEP + name, changes: 1, open: index % 5, total: 10 });
  }
  return out;
}

test("TestEachRootNamedInTheGreetingCarriesThePathOfItsDirectory", () => {
  const roots = [
    { id: "alpha-root", root: SHORT + "alpha-root", changes: 1, open: 1, total: 10 },
    { id: "beta-root", root: SHORT + "teams/beta-root", changes: 2, open: 0, total: 6 },
  ];
  const text = core.rootsAboveBriefingText({ dir: SHORT, roots });
  assert(text.indexOf(SHORT + "alpha-root") >= 0, "the greeting names the directory the root stands in: " + text.slice(0, 500));
  assert(text.indexOf(SHORT + "teams/beta-root") >= 0, "the second root carries its own path: " + text.slice(0, 500));
});

test("TestTheGreetingSaysTheSessionStandsAboveThoseRootsAndNotInsideOne", () => {
  const text = core.rootsAboveBriefingText({ dir: SHORT, roots: rooted(2) });
  assert(text.indexOf(SHORT) >= 0, "the greeting names the directory the session stands in: " + text.slice(0, 500));
  assert(/above all of them, inside none/.test(text), "it says the session stands above them rather than inside one: " + text.slice(0, 500));
});

test("TestTheAboveRootsAnswerCarriesThePathOfEachRootItNames", () => {
  const answer = rootsAboveAnswer(rooted(3));
  assert(answer.indexOf(DEEP + "root-0000") >= 0, "the refusal a call gets names the directory of each root: " + answer.slice(0, 500));
  assert(answer.indexOf(DEEP + "root-0002") >= 0, "every root named by the refusal carries its own path: " + answer.slice(0, 700));
});

test("TestTheNamedRootsStayInsideOneCapAndWhatFallsOutsideIsACountWithNoPath", () => {
  const capped = briefingRootsLine(rooted(3000), { maxChars: 1200 });
  assert(capped.length <= 1200, "the line a greeting is built from stays inside its cap: " + capped.length + " characters");
  assert(/2980/.test(capped), "the count of what fell outside the cap is still stated: " + capped.slice(-300));
  assert(capped.indexOf("/srv/work") < 0, "a line shortened to its cap carries no path at all: " + capped.slice(0, 300));
  assert(capped.indexOf("openspec") >= 0, "what fell outside is sent to the call that lists roots: " + capped.slice(-300));
});

test("TestEveryRootOfThePresentBoundIsNamedWithItsPathInsideTheCap", () => {
  const line = briefingRootsLine(rooted(ROOT_NAMING_BOUND));
  assert(line.indexOf("root-0019") >= 0, "the last root of the present bound is named with its path, not dropped: " + line.slice(-300));
  assert(line.indexOf(" more") < 0, "nothing of a tree this size is stated as a count: " + line.slice(-300));
  assert(line.length <= 4000, "naming every one of them in full stays inside the cap the greeting keeps: " + line.length + " characters");
});

test("TestTheGreetingTextAboveManyRootsCarriesTheBound", () => {
  const text = core.rootsAboveBriefingText({ dir: "/tmp", roots: roots(3000) });
  assert(text.indexOf("root-0019") >= 0, `the first of the sorted order is named: ${text.slice(0, 160)}`);
  assert(text.indexOf("root-0020") < 0, `nothing past the bound of ${ROOT_NAMING_BOUND} stands in the greeting: ${text.slice(0, 200)}`);
  assert(/2980/.test(text), `the greeting states how many more roots stand there: ${text.slice(-200)}`);
  assert(text.length < 4000, `the greeting a session is handed stays short: ${text.length} characters`);
});
