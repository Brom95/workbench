---
name: place-the-instruction
disable-model-invocation: true
description: The entry skill for placing an instruction. Use when a run has to decide where a standing sentence
  belongs: it weighs the homes an instruction can live in, names the home it chose with the fact the choice
  was read from, says when the sentence belongs to a skill body instead of a rules text, and states what the two
  live rules texts hold and how a rule is kept.
license: MIT
---

# Place the instruction

A standing sentence is placed before it is written. The weighing names one home and the fact it was read from;
a home chosen without a fact is a guess, and a guess is not written anywhere.

## When this skill applies

A run has a standing sentence to place - a rule the reader asked for, a behaviour a mechanism of the machine
should hold, a step of a procedure a skill states - and has to decide the home it lives in before it is written.

## What following it consists of

Weigh the homes an instruction can live in, name the one home the sentence chose with the fact the choice was
read from, and write it by the hand its home names. Reader-owned files - `AGENTS.md`, `RULES.md`, reader-owned
skills, and other reader-owned text - are edited directly without the planned-change procedure or tests. Machine-owned skills, rules,
installers, code, and behavior use the change pipeline.

## What the machine's rules are made of

The rules a run is greeted with come from two watched texts at the agent home, and only those two: the reader's
own text (`~/.pi/agent/RULES.md`) and the machine rules text (`~/.pi/agent/MACHINE_RULES.md`). No rules file
stands in a repository, and a run reads no rules file of a checkout.

- A rule the reader asks for is his to place: his text moves, and no change is opened for it.
- A rule about a tool the extension registers or a mechanism it owns is a built-in rule. It stands in the
  checkout's rule list (`rules/skill-and-tool-rules.md`), which the installer writes into the machine rules text,
  and in that live text. When he asks for such a rule to change, both move - the list and the text the installer
  wrote - and the change that moves the list is worked through the pipeline.
- A third kind is not a rule at all: a step of a procedure a skill states. It goes into that skill's body and
  the rules texts gain no copy of it.

## The two texts stand as catalogues

Each live rules text is a catalogue of the situations a run meets (the reader's word of 2026-12-02: «the rules
must become a top-level catalogue that says which skills to read in which situations», and the same
shape for his own text). A line names one situation and the one entry skill that carries it, by the full path of
the file a run opens. One situation is named once across the two texts. A line stating the steps of a procedure
the named body already carries is not placed in a rules text: a run would read the same procedure twice, and the
sentence belongs to the body.

The machine rules text carries beside its catalogue the lines stating how a run calls a tool - the shape of the
script the call is made from and the door to a tool the session was not shown. His own text carries the situations
that are his, and what no skill of the machine carries.

## The shape a rule line takes

A rule line is a duty, not a description. It names one situation, the one entry skill that carries it by the full path of the file a run opens, and the act the run owes at that moment: open that skill by the path and follow what its body states. A line that names the file and stops there - *goes through the skill at*, *is read from the entry skill at* - is not a rule line: it leaves the run free to read the situation as information and go on without the skill. A line stating the steps of a procedure the named body already carries is not a rule line either; those steps belong to the body, and the rules texts gain no copy of them. A rule line is written in English: the rules texts stand in English, the vocabulary that matches a rule to a step is English words, and the tool that writes a rule refuses a line carrying non-Latin script.

The reader's own text and the machine's are held to the same shape. The list the installer writes from is `rules/skill-and-tool-rules.md`; no test asserts the shape of a line's wording, because the shape of prose is not a property a test can hold for the run that follows the rule. A line that reaches an entry skill carries the timing of its opening and the prohibition against reading the situation as already held, so the opening is a step the run takes before the work, not a step it may take after. A sentence that names no skill still owes its placement to the weighing above; this shape is what a rule line carries once the home is chosen.

## The homes an instruction can live in

1. **The machine rules text** - how the workbench itself works: a tool it registers, a skill it ships, a
   mechanism it owns. The catalogue line for a situation the workbench's skill carries belongs here.
2. **The reader's own rules text** - how he wants his work done: reports, drafts, decisions, wording, the order
   he is asked in. The machine text is not opened for it.
3. **A skill of the machine that already carries the situation** - the sentence is a step of a procedure, not a
   rule. The answer names the skill file by the path a run opens and the sentence that body would have carried;
   no rules sentence is written.
4. **The change of the repository the work belongs to** - how one checkout is worked: its build, its tests, the
   shape of its commits. Machine-owned skills, rules, installers, code, and behavior use the repository's
   planned-change procedure; reader-owned configuration and documentation are edited directly.

When a sentence could belong to two homes at once, nothing is written and both readings are named.

## The writing

- A standing rule is written by the rules tool: `agent_rules { action: "write", target, rule }`,
  where `target` is one of `machine`, `user` or `project` (the reader's word of 2026-12-05), and an optional `path`
  names the checkout when the working root holds several projects. The tool refuses a rule sentence inside a skill file.
- A rule sentence is never written into a skill file by the rules tool. A machine-owned skill body moves through
  the change that carries it; reader-owned configuration and documentation are edited directly without the
  planned-change procedure or tests.
- The answer of a write names the home it chose and the fact the choice was read from. If a rules text was chosen
  over a skill, the answer names the skill it passed over, or says that no skill of the machine carries the
  situation.

## How a rule is kept

The machine sets rules; it does not restrict tools. A rule that was not kept is answered by a way to keep it
present to the run at the step where the action happens - a line in that step's own answer, the skill opened for
the situation, the guard that measures the step - and not by a new block written around the tool.

## The bound an entry skill splits at

The own body of an entry skill stands under 8 000 characters (measured 2026-12-02 over the shipped entry skills:
967 and 5 732 characters). A body passing the bound calls for the child split: the parts answering one situation of
their own move into a child skill, which the entry names by the full path of its file, and the entry keeps the order
and the route lines. A leaf skill is read once when a run opens it and stands outside the bound.

## Building the graph

When a rule or skill is added and it grows the graph - a rule gains a companion and moves under a
meta-skill, meta-skills form a meta-category, or a skill stands reachable by more than one path - the graph is
built and restructured through the skill at `~/.pi/agent/packages/pi-workbench/skills/build-the-skill-graph/SKILL.md`.
It names the shape (depth, cycles carried by compaction, membership by more than one parent) and the growth
moments that move a rule under a meta-skill, and the restructuring that moves the routes and the guards with the
change.

## Where this skill ends

It ends when the sentence is placed: the home it chose is named with the fact the choice was read from, and the
sentence is written by the hand that home names. When the sentence could belong to two homes at once, the skill
ends with nothing written and both readings named.
