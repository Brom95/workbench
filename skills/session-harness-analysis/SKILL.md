---
name: session-harness-analysis
description: Analyse a finished run of the agent's own harness for what made it slow or defective, aimed at one
  thing - that the harness works faster and fail less - and turn what is found into a rule, a changed rule, an
  extension, a changed extension, or nothing. Use when the workbench kernel hands a session analysis offer, or
  whenever the reader asks what would make the agent's harness faster or less defect-prone.
license: MIT
compatibility: Any project whose agent works through tools of its own. The reading needs a record of the run.
metadata:
  author: brom
  version: "1.0.0"
triggers: run-ending, change-archived
---

# Session harness analysis

Everything an analysis finds is aimed at one thing: the harness the agent runs in
works faster and fails less. A finding that does not serve that aim is not a result,
and an analysis that finds nothing worth changing says so and opens nothing. The aim
is not a quota.

## What is read

The session's own record, read once: which tools the run called, how each call ended,
what each cost in wall time, and how many calls failed.

What the machine gave the run is part of the record, and is read beside the calls: which
skill triggers held, which skill bodies were carried into the run with them, what those
bodies cost in characters, and what the offered skills cost when no run opened them. The
standing reading `measure/skill-offer-and-use.mjs` answers these over a named record;
the analysis quotes that reading rather than remembering its numbers.

The rules the run worked under are part of the record and are checked against it; how,
and what a rule with no trace to run receives, is held in "How the rules are checked" below.

What is not the subject: an archived change's checklist or its work record. That change
is finished work, already written.

## What the instruments answer

Nothing is measured afresh that a standing reading already answers. Each instrument is named
by its path under the store the skill stands in, so the same list works on a machine that is
not this one, and each line says what to look for in it rather than only what it prints.

- `units/self-review/review.mjs` — the families the machine's own script failures fall into,
  how many each holds, which a finished change already covers, and which owe a proposal.
  Look for a family a change covers whose count per thousand script calls has not fallen.
- `measure/wrapper-call-scan.py` — one session record where every tool call goes through one
  wrapper: the doors really called inside the script text, and the calls that never started.
  Look for a call shape that repeats inside a single run.
- `measure/session-scan.mjs` — what the tools actually got in one record: which were called
  and what each returned. Look for a call made only to learn the name of a tool.
- `measure/tool-call-friction.mjs` — what a run pays when the catalog it was handed disagrees
  with the tool it calls: a call refused on an argument, a call made to find out what a tool is
  called. Look for a refusal that repeats across sessions.
- `measure/tool-wall-time.mjs` — the wall time a session spends waiting inside a call, its
  longest single call, and that wait's share of the session. Look for a wait that is a defect in
  the call rather than the size of the work.
- `measure/tool-discovery-probe.mjs` — whether a run reaches a tool it was not shown. Look for
  a tool reachable only by guessing its name.
- `measure/shell-versus-tool.mjs` and `measure/python-through-shell-count.mjs` — how often a
  run reaches for the shell where the catalog names a ready-made tool, python carried in a
  here-document among them. Look for a door the machine owns and does not use.
- `measure/skill-offer-and-use.mjs` — what a session is told about against what it opens: the
  offered skills, the bodies carried by a trigger, and what each costs per request. Look for a
  body paid every request for a situation the machine reaches rarely.
- `measure/skill-structure-scan.mjs` — whether each of the machine's own skills states when it
  applies, what following it consists of, and where it ends. Look for a skill missing a part.
- `measure/rules-length-budget.mjs` — what the standing rules text costs, whether it stands
  inside its bounds, and which rules a check in the repository answers. Look for a rule with no
  check beside it, and for what that rule paid since the last reading.
- `measure/rules-resend-payments.mjs` and `measure/reminder-before-after.mjs` — what an
  instruction re-sent every request pays, and what a reminder changed in the runs that carried
  it against the runs that did not. Look for a line paid in every request that moved nothing.
- `measure/reader-message-language.mjs` — the words in the answers a run sends the reader that
  belong to no language the message itself stands in. Look for shorthand the reader never used.
- `measure/checkout-sweep.mjs`, `measure/temp-roots-sweep.mjs` and `measure/agent-home.mjs` —
  what the checkout holds that no run uses, what scratch roots runs leave behind, and whether a
  reading finds the agent home of the machine it stands on. Look for ground a run wrote into
  without choosing it, and for a reading that would break on another machine.
- `measure/web-engine-sweep.mjs` — what each search engine actually answers from this machine.
  Look for an empty search reported as a fact about the subject.
- `measure/lever-price.mjs` — what the two levers cost, read from this machine: the wording a
  session is handed, and the harness selection that decides what it is shown. Look for the
  cheaper lever being the one not taken.

## How the rules are checked

The rules the run worked under are part of the record, and they are checked. A compliance
summary is not the point - the point is whether a rule the machine pays for in every request
actually holds, and a rule that never holds is a cost with no behaviour behind it.

For each rule the live rules text carries, the analysis names the trace that would show the
rule was kept, runs that trace over the window it reports, and states for each rule whether
the trace held, broke, or cannot exist. Three traces are already produced by the machine and
are unwired:

- `units/self-review/review.mjs` answers the rules about script calls - a script passed as
  written, an edit following a read - through the failure families it counts. A rule with a
  family counting against it in the window is a rule whose trace broke, and the analysis quotes
  one breaking answer from the record rather than describing the rule again.
- The draft files a run writes before an answer, in the scratch home the machine's own rule
  names, answer the rule that a message to the reader is drafted twice. Their presence or
  absence in the window is read with `measure/session-scan.mjs` over the same record.
- A search call in the record answers the rule that a research step goes beyond the checkout;
  its absence is the trace breaking, and `measure/web-engine-sweep.mjs` says what the engines
  would have answered.

`measure/rules-length-budget.mjs` prints which rules a check in this repository answers and
what the unchecked ones cost, and the analysis starts from that line rather than recounting it.

A rule whose trace cannot exist is named as untraceable with the characters it costs, and
receives one of three outcomes: a check that a test can run, a gate at the step where the
action happens, or a proposal to drop the rule. Writing another paragraph about the rule is
none of the three, and neither is writing another rule that repeats it - the rules text is paid
in every request the run sends.

## How the reading is done

- One pass over the record, with the ground it reads bounded to that record. A reading
  that walks a whole directory or re-runs a command to look at its output twice is a
  defect in the reading, not caution.
- Every number names the file or record it came from and the time it measured.
- A step that could outlive one turn is started in the background and its result read
  when it lands; a bounded foreground step names the bound it stops at.
- Cost is compared against what the same work cost when it was written the other way,
  so the finding is about the form of the step and not about the machine it ran on.

## What an outcome is

An outcome is one of: a rule, a change to a rule, an extension, a change to an
extension, a skill carried by a named trigger, an extension prepared so another machine
can install it, or nothing. Each carries the number it expects to move and how the next
analysis re-measures it. Where a rule and an extension both reach the same friction,
the extension is chosen when the behaviour can be enforced by code and checked by a
test; the rules file is paid in every request, so it gains a sentence only when no
mechanism can hold the behaviour.

A behaviour that belongs to a run only while a situation stands is offered as a skill
with the trigger that carries it. The choice is priced, not felt: the characters the body
pays while the trigger holds are set beside the characters the rule it replaces paid in
every request, the cheaper side is taken, and the reading that decided it is named. Where
the trigger the finding needs is not computed by the machine, that is said, and the rule
stays until the vocabulary grows.

How big a finding is decides what it buys, and the bound is what keeps an analysis from
spending itself on measuring. What an analysis writes on its own is one thing: a proposal per
finding - the mistake, the reading that counted it, its count - carrying no task rows, opened in
the store whose code the mistake lives in. Everything bigger is named and recommended, not
worked: opening a change with task rows, working those rows, writing rules text and archiving a
change wait for the reader's named word.

- A single sighting: nothing is written, and that is a complete result.
- A shape that repeats inside one run, or the same reason in three or more sessions: the
  proposal, with the shape it recommends named in it - a rule, a change to a rule, a skill
  carried by a named trigger, a change to an extension, a gate at the step where the action
  happens - and the row it would deserve, written as a recommendation the reader names.
- A family a finished change already covers and still counts: the recommendation is a fix where
  the action happens - the refusal a tool answers, a gate at the step, a line in the catalog the
  run is handed - rather than another reading of the same record.
- Another measuring script: only for the family named for a measure that could not run. Every
  other finding is worked with the instruments above and the code they point at, because a change
  that touches nothing but measurement files has changed what the machine reports and not what it
  does.

An extension is prepared for another machine when the finding is about what the extension
assumes about the rig it runs on - the paths it names, the agent home it expects, the
build of pi it is loaded into. The outcome then says what a stranger's install has to be
able to do, and what it currently cannot.

## Where this skill ends

It ends when every finding has an outcome named for it - a rule, a change to a rule, an
extension, a change to an extension, a skill carried by a named trigger, an extension
prepared for another machine, or an explicit nothing - and each outcome carries the
number it is meant to move. It ends early when the record holds nothing worth changing:
saying so is a complete result, and opening a change to have one is the failure this skill
guards against.

## Shape of the answer

A finding is reported by what stops happening in the harness once it is worked - that a
step can no longer hang, that a call whose meaning is clear is no longer refused, that a
class of failure now has a number beside it - rather than by the reading that produced
it. Name the record each finding came from in the same breath, and carry a figure only
where it prices a choice. Where a mechanism was looked at and left alone, say that it was
considered and why it stands. Continuous prose in the reader's language; no counts of
steps for their own sake, and no list of which rules the run obeyed.