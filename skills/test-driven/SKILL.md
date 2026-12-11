---
name: test-driven
disable-model-invocation: true
description: Implement a feature or fix a bug test-first - write the failing test, watch it fail, write the minimal
  code that passes, watch it pass, then refactor - and keep the tests lean by testing behavior through the public
  interface, not the implementation. Use when a feature is built or a defect is fixed where the test-first discipline
  governs the work, or when a test discipline is being set for a change.
license: MIT
compatibility: Any project whose agent writes tests through tools of its own.
metadata:
  author: brom
  version: "1.0.0"
---

# Test-driven work

A test written after the code proves nothing about the code: it passes immediately, so it may test the wrong thing,
test the implementation instead of the behavior, or miss the edge case that was forgotten. A test written first and
watched to fail proves it can catch the defect. So the failing test comes first, the minimal code second, and the
tests stay lean by testing what the machine must do, not how it does it.

## When this skill applies

A feature is built or a defect is fixed where the test-first discipline governs the work, or a test discipline is
being set for a change. A throwaway prototype, generated code or a configuration file is an exception the reader's word
names; a row of a planned change that only runs an existing command is not this work.

## What following it consists of

1. Write one minimal test that states the behavior the machine must keep, through its public interface. Name it for the
   behavior, not the implementation. Read the code under test with `read` and `grep` for the existing tests and the
   callers, so the test states a use that is not already held.
2. Watch it fail. Run the test with `bash` and read the answer: it fails for the expected reason - the behavior is
   missing, not a typo. A test that passes immediately is testing existing behavior; fix the test. A test that errors
   is fixed until it fails correctly.
3. Write the minimal code that passes - no feature beyond the test, no refactor of other code, no abstraction invented
   for one caller. Watch it pass with `bash`, and run the whole suite, not only the file written: a green run of the
   new test is not a green suite. Any failure the run shows goes in the report by name.
4. Refactor only after green: remove duplication, improve names, extract helpers, keep the suite green, add no
   behavior. Measure what a count depends on with `bash` or `python` and quote the command and the file.
5. Repeat for the next behavior. A defect found is closed by a failing test that reproduces it first, then the change
   that makes it pass - the test proves the fix and prevents the regression.

## What keeps the tests lean

The suite grows with the behaviors the machine must keep, not with the implementation's shape:
- Test behavior through the public interface, not private methods or inner workings; a test coupled to the
  implementation breaks on every refactor and proves less.
- One behavior per test. A name with "and" in it states two; split it.
- Real code, mocks only where a dependency is genuinely unavoidable; a test that asserts on a mock's behavior tests
  the mock, not the machine.
- No coverage for coverage's sake. A number a `python` or `bash` measure reports is a lead, not a goal: the question
  is whether the test catches the defect it states, not whether the figure rose.
- Where a behavior is removed, the test that held it is removed with it; no test is written for an absence.

## What is not asked for at every step

A red-first test is required where a behavior is added or a defect is fixed, not for every trivial row of a change
that only moves data or renames. The discipline is held to the work that earns it: a row that runs an existing command,
reads a file to answer a question, or measures a record is not a behavior change and writes no test-first.

## What stays out of this skill

The order a run walks before it writes code, and what is never cut for brevity, are carried by the working-with-code
skill, named below. The shape of the suite a project already holds is that project's own.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| The code being written is a tool this repository adds to the agent's own session | `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md` |
| A step in front of the run needs more time than one turn answers | `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` |

## Where this skill ends

It ends when every behavior the work added is held by a test watched to fail first, the whole suite answers green, and
the tests state behaviors through the public interface rather than the implementation's shape.
