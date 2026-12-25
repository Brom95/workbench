---
name: working-with-code
disable-model-invocation: true
description: The entry skill for code work. Use when a run reads, changes, or writes code in a project: it states
  the order a run walks before it writes anything, what it must not cut for brevity, what it checks before it calls
  a step done, and which skill to open for the situation it is in - naming each by the full path of its file and
  opening none of them itself.
license: MIT
compatibility: Any project whose agent writes code through tools of its own.
metadata:
  author: brom
  version: "1.0.0"
---

# Working with code

The one route a run of this machine follows when the work is code. This file carries the order and the routing; the
skills named below carry the procedures of each stage. Nothing is written from this file.

## When this skill applies

A run is about to read, change, generate, or delete code in a project - a function, a script, a test, a config a
program reads, a migration, a build step - or it is deciding whether a piece of work is a code change at all. A
step that only runs an existing command, reads a file to answer a question, or measures the machine's own records
is not this work and opens nothing here.

## Planned changes and tests boundary

Machine-owned skills, rules, installers, executable code, or tool behavior use the repository's planned-change
procedure. Reader-owned configuration and documentation - `AGENTS.md`, `RULES.md`, reader-owned skills, and other
reader-owned text files - are edited directly without that procedure or tests; read the result back instead.

## What following it consists of

1. Walk the order before writing anything, and stop at the first answer that holds:
   - is the thing needed at all, or is it a want that a decision the reader has not made assumes;
   - does this code already do it - the repository, the module, a helper a neighbour file calls;
   - does the language's standard library or the platform do it;
   - does a dependency the project already installed do it;
   - does one readable line do it;
   - only then the minimum that works.
   Say in one line which of those answers held, so a run that adds nothing says that it added nothing.
2. Keep what is never cut for brevity: validation at a trust boundary, error handling that prevents data loss,
   security, accessibility, anything the reader asked for, and the test that a changed verdict belongs to. A
   smaller change that removes one of those is not a smaller change; it is a different piece of work.
3. Read what is about to be changed before changing it.
4. Code, its comments, the names it carries, and the documentation a run writes are written in English. A message
   to the reader is written in his language, and the reader's own rules text states how it is drafted.
5. Choose the smallest change that keeps the behaviour, and keep the change in the files the work belongs to:
   no second copy of a rule the standing text already carries, no helper written where the platform has one, no
   abstraction invented for one caller.
6. Run the gate the project names before calling a step done - its test suite, its type check, the check its
   instruction file names - and read the answer rather than assume it. A step that could outlive one turn goes to
   the skill named below for long steps.
7. Where the work is finding or fixing a defect, the defect is a row of the change that carries it - the
   red-then-green path is a stage inside that change's apply, not a route around it: write the check that fails
   for the defect first, then the change that makes it pass, within the change. Where a script was written to
   answer one question, the row that used it removes it.
8. Report what was done in the shape the reader's own rules text names, and name what was skipped or not checked
   in the same sentences that name what is unfinished.

## What a test is held to

- One use case is guarded by the one test that states it; when the use case changes, exactly that test changes with it.
- A defect search writes the failing check first and runs it against the machine lacking the behaviour; the printed failure is quoted in the row's evidence. A red-first test is not asked for at every row.
- A test states a presence - a behaviour the machine must keep. Where a behaviour is removed, the test that held it is removed with it and no test is written for the absence; the removal is closed by the shell-measured deletion, the path read back as gone, the suite answering 0 fail.
- A guard holding a sentence a tool prints, not the use case that sentence states, is not kept.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| A step in front of the run needs more time than one turn answers | `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` |
| A report or a question goes to the reader while the work is in progress | `~/.pi/agent/RULES.md`, the reader's own rules text |
| The code being written is a tool this repository adds to the agent's own session | `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md` |
| The change is reviewed before it merges, or a diff or a pull request is read | `~/.pi/agent/packages/pi-workbench/skills/review-a-change/SKILL.md` |
| A feature or a defect is worked test-first, or a test discipline is set for the work | `~/.pi/agent/packages/pi-workbench/skills/test-driven/SKILL.md` |
| A question whose answer owes context the run does not hold - a library, a pattern, a prior decision, or a comparison read out of a checkout | `~/.pi/agent/packages/pi-workbench/skills/research-and-analysis/SKILL.md` |
| An instruction has to be placed - a rule the reader asked for, a behaviour of the machine, or a step of a procedure | `~/.pi/agent/packages/pi-workbench/skills/place-the-instruction/SKILL.md` |
| A question is answered by a tool of this machine | the tool itself, asked through that tool rather than through the shell |

A route for a project's own conventions is that project's instruction file, at the root the work stands in; this
file carries no project's conventions.

## What stays out of this file

The shape of the script a run writes and the doors it calls from that script - the call form a tool is reached
with, the helpers that build a script's answer, the bounds line a script states for itself, and the way to a tool
the session was not shown - stand in the machine rules text the run is greeted with, in full. They are not
repeated here: a call a run makes every step is a call the run must not have to look up.

## Where this skill ends

It ends when the run holds the skill for the act it is doing and has run the gate that says the step it wrote is
done - or when it has said, in one line, that the work needed no new code. It ends early and completely when the
answer to the walk is "this code already does it", "the platform does it", or "one readable line does it": naming
that answer is the result, and writing the new thing anyway is the failure this skill guards against.
