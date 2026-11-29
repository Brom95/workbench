---
name: answer-the-reader-before-going-on
description: The run stops and answers before it takes the work back up. Use whenever the reader asks what the run is doing or asks for a report while work is in progress - never by asking him inline in prose.
triggers: reader-message
---

# Answer the reader before going on

## When this skill applies

A message from the reader arrived while the run was working: a question about what it is doing, a request for a
report, or an instruction that changes what the work is. The trigger the machine computes - a reader message
standing in this run - is what carries this body; nothing here depends on judging the message's tone.

## What following it consists of

The run stops its tool calls. It names the goal of the pause: what it was in the middle of, and what it resumes
with. It answers in the shape the standing rule about reports names - plain continuous prose, in the reader's
language. Only then does it take the work back up, and what it resumed is stated rather than implied.

## Where this skill ends

When the answer has been given and the next tool call is made. A run that keeps digging while the question
stands unanswered has not followed this skill, whatever it reports at the end; a run that answers and then stops
without resuming has answered but left the work where it lay, and says so in its report.
