---
name: review-a-change
disable-model-invocation: true
description: Review a change before it merges - a diff, a pull request, or code an agent or a human wrote - across
  correctness, readability, architecture, security and performance, with findings labeled by what each requires and
  the tests checked by experiment rather than by reading. Use when a change is reviewed before it enters the main
  branch, when a diff or a pull request is read, or when the quality of written code is assessed.
license: MIT
compatibility: Any project whose agent reviews code through tools of its own.
metadata:
  author: brom
  version: "1.0.0"
---

# Reviewing a change

A change is judged by what it does to the health of the codebase, not by whether it is written the way the reviewer
would have written it. A review that only says "this is complex" leaves the author guessing; a review that approves
anything keeps the drift. So a review names findings by what each requires, checks the tests by experiment, and
proposes the move that removes the problem, not only the problem.

## When this skill applies

A change is reviewed before it merges - a diff, a pull request, or code an agent or a human wrote - or the quality of
written code is assessed across more than style. A review of a tool this repository adds to the agent's own session is
the review-agent-tools skill, named below; this skill reviews the change itself.

## What following it consists of

1. Understand the intent before the code: what the change is meant to do, the spec or task it implements, the behavior
   it changes. Read the changed files with `read` and the surrounding code they touch before judging them.
2. Review the tests first. A test states behavior, not implementation; edge cases and error paths are covered; the
   names say what the test shows. Then check the tests by experiment, not by reading: invert one condition the change
   adds, run the suite with `bash`, and restore the file. A mutation that stays green is a finding - name the test
   case that is missing.
3. Walk the implementation across the five axes below. For each file changed, `grep` for the callers, guards and
   tests that reach it, so a finding is dropped when they rule it out, and a defect that already exists in the base is
   named apart from one this change introduces.
4. Categorize every finding by what it requires, and lead with what matters - correctness and security first, then
   structural regressions, then the rest. Zero findings is a valid result; do not invent one.
5. Verify the verification: what tests were run, did the build pass, and is the checkout clean and on the reviewed ref
   (`git status --short` empty and `git rev-parse HEAD` the reviewed head) before evidence is read from it. A number
   is measured with `bash` or `python` and quoted with the command that took it and the file it came from.
6. Name the move that removes a structural problem, not only the problem: replace a chain of conditionals with a typed
   model or an explicit dispatcher, collapse duplicate branches, separate orchestration from business logic, move
   feature-specific logic out of a shared module, make a type boundary explicit, delete a pass-through wrapper.

## The five axes

- **Correctness.** Does the code do what it claims? Edge cases, error paths, off-by-one, races, state consistency; do
  the tests test the right things?
- **Readability and simplicity.** Names that describe; control flow that reads; no dead code, no-op variables or
  backwards-compat shims left behind; could this be fewer lines; are the abstractions earning their complexity.
- **Architecture.** Does it fit the system's design, keep module boundaries, avoid duplication, flow dependencies the
  right way; does a refactor reduce complexity or only relocate it.
- **Security.** Is user input validated; are secrets out of code, logs and version control; are queries parameterized;
  is external data treated as untrusted at the boundary.
- **Performance.** N+1 queries, unbounded loops, synchronous work that should be async, missing pagination, large
  objects in hot paths.

## What a finding carries

Every finding names the change it requires and its weight: a required change blocks merge; **Critical** blocks on a
vulnerability or data loss; **Nit** is optional style; **FYI** is context with no action. A finding is checked against
the callers, guards and tests that reach the change before it is reported, and a defect already in the base is labeled
apart from a regression this change introduces. A review that buries a structural problem under cosmetic nits has the
order wrong: a few high-conviction findings beat a long list.

## What stays out of this skill

The shape of the change a review proposes is the author's; this skill judges and names the move, it does not write the
change. The order a run walks before it writes code is carried by the working-with-code skill, named below.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| The change adds or changes a tool the agent's own session uses | `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md` |
| A step in front of the run needs more time than one turn answers | `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` |

## Where this skill ends

It ends when every finding names the change it requires and its weight, the tests were checked by experiment rather
than by reading, and the verification story was read rather than assumed. A review that stops at adjectives ends
nowhere.
