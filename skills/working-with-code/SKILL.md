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
3. Read what is about to be changed before changing it. An edit whose target was looked at through a shell command
   rather than read as a file is an edit written blind.
4. Write a code pattern search or replacement by structure, not by text: open the skill at
   `~/.pi/agent/npm/node_modules/pi-lens/skills/pi-lens-ast-grep/SKILL.md` and use its rule form. A grep over a
   source tree answers a different question.
5. Code, its comments, the names it carries, and the documentation a run writes are written in English. A message
   to the reader is written in his language, and the skill named for that work states how it is drafted.
6. Choose the smallest change that keeps the behaviour, and keep the change in the files the work belongs to:
   no second copy of a rule the standing text already carries, no helper written where the platform has one, no
   abstraction invented for one caller.
7. Run the gate the project names before calling a step done - its test suite, its type check, the check its
   instruction file names - and read the answer rather than assume it. A step that could outlive one turn goes to
   the skill named below for long steps.
8. Where the work is finding or fixing a defect, write the check that fails for the defect first, then the change
   that makes it pass. Where a script was written to answer one question, the row that used it removes it.
9. Report what was done in the shape the appeal skill names, and name what was skipped or not checked in the same
   sentences that name what is unfinished.

## What a test is held to

- One use case is guarded by the one test that states it. When the use case changes, exactly that test
  changes with it and the rest of the suite is left alone.
- Where the work searches for or fixes a defect, the check that fails for the defect is written first and run
  against the machine that lacks the behaviour; the failure it printed is quoted in the evidence of the row. A
  red-first test is not asked for at every row.
- A test states a presence - a behaviour the machine must keep. A test written to assert that a file, a line or a
  pointer is no longer there is not written at all: what a row removes is closed by the deletion measured in the
  shell, the removed path read back as gone and the suite answering 0 fail.
- A guard that holds a sentence a tool prints, rather than the use case that sentence states, is not kept.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| The work is a change the project plans: exploring it, writing its proposal, design and checklist, working its rows, archiving it | `~/.pi/agent/packages/pi-workbench/skills/openspec/SKILL.md`, which names the stage-order skill and the artifact-shape skill and says which to read for which stage |
| A stage of a planned change is being worked now | the skill the openspec entry skill names for that stage, by the path that file gives |
| A step in front of the run needs more time than one turn answers | `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` |
| A report or a question goes to the reader while the work is in progress | `~/.pi/agent/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md` |
| The code being written is a tool this repository adds to the agent's own session | `~/.pi/agent/packages/pi-workbench/skills/review-agent-tools/SKILL.md` |
| The reader asked what a finished run of this machine cost, or what would make it faster and less defect-prone | `~/.pi/agent/packages/pi-workbench/skills/session-harness-analysis/SKILL.md` |
| A code pattern has to be found or replaced by its structure | `~/.pi/agent/npm/node_modules/pi-lens/skills/pi-lens-ast-grep/SKILL.md` |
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
