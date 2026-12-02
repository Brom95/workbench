---
name: review-agent-tool-description
disable-model-invocation: true
description: Read a tool's description and its parameters as an instrument - the four questions the text has to
  answer, where a worked call can stand in the harness that carries it, and what the added sentences cost every
  request. Use when a tool's description or parameter names are being written or reviewed.
license: MIT
---

# Reading a description as text

A tool's description is the only part of it the model reads before deciding, so it is read as an instrument, not
as documentation. The standard here is not this project's invention: it comes from Anthropic's *Writing effective
tools for AI agents* (2025-09-11), read by this repository on 2026-11-13 and again on 2026-11-14, and from the
Claude Platform guide to defining tools ("Best practices for tool definitions", read 2026-11-14). The numbers
this section is paired with are ours, and they live in the dated research notes beside the change that measured
them.

## When this skill applies

A description, a parameter name, or a refusal sentence of a tool is being written or reviewed.

## What following it consists of

Ask four questions of the text, and treat a missing part as the defect:

1. **What does it answer?** Not the implementation - the question. "Which rows of one change are open, and what
   do the file holds for each of them" is a question; "wraps the instructions command" is not.
2. **Which call does it stand in for?** The shell command, named in words, so the agent learns the tool before it
   wastes a call on the other side of it.
3. **Which argument does each action read, and what does it change in the answer?** A tool with several actions
   names the arguments per action, not one shared blob: an agent that has to discover by refusal that one action
   calls the value `item` while another calls it `change` has paid for a lesson the text could have given. Where
   the program behind the tool uses two words for one value, accept either and say so; where two names arrive
   with two different values, refuse and name both.
4. **What does it not answer, and where does that belong?** A write that lives behind a confirmation, a search
   this tool cannot do, a question that belongs to a human: naming the wrong tool is what stops the call that
   would have been refused anyway. The description should carry at least three or four sentences, and every
   optional argument whose shape is not obvious needs an example of a well-formed call - a worked call beats a
   paragraph about it.

Check the arguments the same way: one name means one thing across the machine; every parameter says what it does
to the answer rather than that it exists; and a value the CLI would only misread (`0`, `-3`, `abc` where an
ordinal is asked for) is refused before anything runs, with the shape of a good one in the sentence.

Put the examples where the harness can carry them. Some harnesses have a field for worked inputs; pi does not -
measured against pi 1.5.2, `pi.registerTool` takes `name`, `label`, `description`, `parameters`, `promptSnippet`
and `promptGuidelines`. So a worked call goes inside the description, and a rule the model must follow goes in
`promptGuidelines` with the tool's own name spelled out, because those bullets arrive flat in the rules section.

Charge the text for what it costs. A longer description rides in every request that has the tool, so the review
prints the length of each description (a test that prints `description.length` for every registered tool is the
whole instrument) and weighs it against the calls the added sentences save. A description that grew with no
number beside it is a preference, and says so.

## Where this skill ends

It ends when each of the four questions has an answer in the text or a named change to make, and the description
carries its length beside a claim about what the added words buy.
