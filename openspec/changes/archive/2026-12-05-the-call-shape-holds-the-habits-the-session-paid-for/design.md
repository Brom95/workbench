# Design

The two habits are sentences about how a script of this machine writes its calls, and the call-shape part is the text that answers exactly that question. They stand there and nowhere else.

## Option A - two sentences in CALL_SHAPE_LINES (chosen)

The part is composed once (standing-prompt.js, callShapePartOf) and the script door's description is filled from the same reading (standingCallShapeTextOf), so one edit reaches both the standing text and the description. The voice guard (standing-voice.test.mjs) and the call-shape test read the composed text, so the sentences are measured like every other word of it. The cost is the characters the part pays on every request of a session that writes its calls from a script - about 340 - which the reader accepted when he named the fix.

## Option B - a line in the machine rules text (rejected)

The rules text is paid on every request of every project, including sessions that never write a script, and the catalogue it is written from holds situations, not procedures of one tool door. A habit about how a script prints an answer is not a situation the rules text carries.

## Option C - a change in the codemode harness itself (rejected)

The harness that runs the script and prints its result is pi's, not this repository's (units/workbench/index.ts reads its mode from the harness and changes nothing of it). This repository regulates the description; the reader's word of 2026-12-05 named that description.

## The two sentences

- The result habit: a call's answer is a value the script prints, and the shape is read from it with serialization rather than a plain string conversion, because an object answer prints as [object Object] under the plain conversion. Named without quoting any tool the session is not shown: the sentence is about the script's own printing, not about a tool.
- The search habit: a search for text a script carries - a sentence, a quoted argument, a shape with braces or quotes - is written with the literal flag the search call's declaration carries, not as a pattern. The search call (tools.grep) is named in the part already, so naming its literal flag names a call the session is shown.

## What stays out

No third habit. The gates that turn a run back (a hand tick, a repeated confirm) are guards working as designed, and the single-search-over-the-repo move is a procedure of a change, not a sentence of a standing text.
