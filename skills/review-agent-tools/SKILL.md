---
name: review-agent-tools
disable-model-invocation: true
description: Review or write a tool that a repository adds to an agent's own session - a wrapper over a CLI, a
  question or dialog tool, a script the agent is meant to call - against what makes a tool easy for an agent to
  use. Use when adding or changing such a tool, when the reader asks what to improve about the agent's tools, or
  when a review of the tool surface is being written up.
license: MIT
compatibility: Any project whose agent works through tools of its own. Nothing here needs a particular harness.
metadata:
  author: brom
  version: "1.2.0"
---

# Reviewing a tool the agent uses

A tool is not a function with a docstring. It is a contract with a non-deterministic reader: the agent may call
it, answer from memory instead, fill a parameter wrongly, or reach for the shell. So a tool is judged by the
share of moments in which the agent ends up doing the right thing with it - and the cheapest place to win that
is the description and the parameter names, not the implementation.

## When this skill applies

A tool the agent's session uses is added or changed, the reader asks what to improve about the agent's tools,
or a review of the tool surface is being written up.

## What following it consists of

Take stock of what the session already used, judge every tool the review reaches - new or existing - against the
checklist below, and name for each finding either the change to open or the measurement that would show it.

## The checklist

Before this checklist reaches for anything new, it takes stock of what the session already used: for every tool,
skill or rule the session actually reached for, say whether it is kept, reworked, narrowed, widened or retired,
and what would change in it. The cheapest remedy in a session is usually a change to a tool already in it - two
call shapes that should have been one, a hazard the tool could absorb instead of leaving to a note - and a review
that lists only new candidates has skipped it. The items below then judge what is proposed, new or existing, on
the same grounds.

1. **Does the description name the call it replaces?** The single highest-value line a wrapper's description can
   carry: "this answers what `git log --stat` would answer; reaching for the shell here is what this tool is
   for". Name the shell commands in words. A tool whose description never mentions the alternative it is
   replacing leaves the agent to discover the tool by wasting a call - and if the harness then refuses the
   wasted call, the refusal is doing the description's job at the worst possible moment, after the mistake.
2. **Is it shaped like a workflow, not like an API?** One call that does what the agent would otherwise do in
   three - fetch, filter, format - beats three passthrough calls. Count the calls a realistic task needs: that
   number is the tool's weakness.
3. **Would more tools be worse?** A tool that only mirrors an existing command or endpoint rarely earns the
   context its description costs every request. Adding a verb-shaped tool is usually the wrong answer to "the
   agent picked the wrong tool".
4. **Are the parameter names unambiguous, and the same word used for one thing across the machine?** `path` that
   means a directory here and a file there is a defect the agent will find eventually. Name what the value is
   (`change`, `project_dir`, `row`), and check what the other tools of this machine already call it.
5. **Do the names say what the tool is about?** A name that reads as something else - "the state of the tool" for
   a check of an installation - costs the agent a wrong call before the description is ever read.
6. **Does the response carry signal, not plumbing?** Human-readable names over opaque identifiers; the fields the
   next step needs, and no more. If the caller sometimes needs identifiers for a follow-up call, offer a
   verbosity knob (`concise` / `detailed`) rather than always returning both.
7. **Is the answer bounded, and is the bound honest?** Truncate with a reason and a next step ("showed 20 of 134;
   narrow with X"). Never print a floor and call it a total: a count is the number the tool counted. State where
   each number came from, so the agent can quote the answer instead of quoting its memory. When the answer is too
   big for its bound, ask the narrower question yourself - the program behind the tool usually has a filter for
   exactly this - and print what you narrowed and what remains, with the argument that reads the rest. A stopped
   document teaches the agent to go and read the file, which is the round trip the tool existed to avoid.
8. **Is the refusal a lesson?** An error must name the wrong thing, the thing wanted, and the exact call or
   argument that supplies it. An error code, a stack trace, or a bare "invalid input" teaches nothing and buys a
   second wasted call.
9. **Where the agent's judgement is at risk, put the boundary in the text.** Which actions need the human's word,
   what must never be a side effect of another failure, what the tool will not do on its own initiative. These
   sentences look like prose and behave like guardrails.
10. **Name the wrong move, not only the right one.** "A flag is not how you pass this - it is an argument of the
    call" prevents a class of mistakes a positive instruction does not.
11. **Does the description carry the four parts, in words an agent can act on?** Work it through the description
    skill named below: what the tool answers, the call it stands in for, which argument each action reads and
    what that argument changes in the answer, and what the tool does not answer and where that belongs instead.

## What not to do

- Do not build a routing table, a dispatcher, or a permanent measuring apparatus to compensate for weak
  descriptions. A table costs a session's attention forever; one line in the right description costs it once.
  If such an apparatus is removed, its knowledge moves into the descriptions, not into a smaller table.
- Do not split a capable tool into one tool per verb of the program it wraps.
- Do not trust the agent's own account of why it chose a tool. Read the transcript and the counts; an agent
  omits more than it reports.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| The description and the parameter names of a tool are written or judged | `~/.pi/agent/packages/pi-workbench/skills/review-agent-tool-description/SKILL.md` |
| The finding needs the measurement that carries it, or the review reads what was measured before it | `~/.pi/agent/packages/pi-workbench/skills/review-agent-tool-measurement/SKILL.md` |

## Where this skill ends

It ends when every finding names either the change to open or the measurement that would show the finding, and
the record line says what the next review re-runs. A review that stops at adjectives ends nowhere. After that the
skill stops applying: a session building the tool it just reviewed follows the change it opened, not this file.
