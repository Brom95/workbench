## Context

The analysis offer is composed by sessionAnalysisOffer in units/workbench/index.ts, and its behaviour is specified by the requirement The kernel offers the analysis after a change is archived in openspec/specs/agent-tool-review/spec.md. The machine's rules file carries no analysis rule - a search of it for the word returns nothing - so the offer text is the only place the method is stated to a run, and it said what the analysis reads and what it may propose, never what it is for.

The reader's word of 2026-12-03 already moved the analysis itself into kernel work rather than a line in the standing rules. This change follows the same direction to its end: the method and the aim belong to the workbench, which can hold them in code and in a skill it installs, and a run reads them when it is about to analyse.

## Goals / Non-Goals

Goal: an analysis is aimed at a faster harness with fewer defects, and the run that performs it reads the method from a skill the workbench installs. Non-goal: a faster analysis mechanism, a new measurement tool, a rule in the machine's rules file, or an analysis that runs without the reader's word.

## Decisions

1. **The method goes into a skill, not the rules file.** The rules text is paid in every request - 12,171 characters against a 12,300 bound measured by measure/rules-length-budget.json - while a skill body is read only by the run that loads it, and the offer is what makes a run load it. The lower rung, a sentence in the rules text, was passed for that cost and for the reader's word that the rules about the analysis belong to the kernel.
2. **The offer states the aim and names the skill.** The kernel already composes one message per archive, so no new mechanism is added; the test reads the composed message. The skill's own description carries the aim as well, because the description is what a session sees when it chooses a skill.
3. **The outcome shapes are unchanged** - a rule, a changed rule, an extension, a changed extension, or nothing - and the skill states that the aim is the aim, not a quota: an analysis that finds nothing worth changing says so and opens nothing.
4. **The skill must pass the standing skill measure.** measure/skill-structure-scan.mjs holds every shipped skill to activation, procedure and end, so the new skill names where it ends rather than only what to do.

## Risks / Trade-offs

A skill is read only when a run loads it, so the offer names the skill rather than only implying it. The requirement and the skill both state the aim: the requirement holds the kernel to stating it and naming the skill, the skill carries the prose a run follows. A fourth shipped skill moves the skill measure's row count from three to four, which the measure prints either way.