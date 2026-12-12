---
name: research-and-analysis
disable-model-invocation: true
description: A question that needs evidence the run does not hold - a fact of the world, a comparison before a decision, a claim to check, or material to analyze - is worked as an investigation with hypotheses before the search, sources read whole, and confidence from evidence. Use when the answer demands retrieval or analysis beyond what the run holds, or when a run is asked to investigate.
license: MIT
compatibility: Any project whose agent researches through tools of its own.
metadata:
  author: brom
  version: "1.0.0"
---

# Research and analysis

## When this skill applies

The answer the run owes rests on evidence it does not hold: a fact of the world - a version, a behavior, the state of documentation, the current state of a thing - a comparison of options before a decision, a claim to be checked, or material to be analyzed: a codebase, a log, a dataset, a document. A question a single search or one read would settle is not this work, and neither is a step that only runs an existing command.

## What following it consists of

1. **Frame the question.** Name the decision the answer serves, the entities, the period, the geography and the scope, and what could change the answer. State the assumptions you proceed on when a scope question would cost the reader a round trip and the answer does not turn on it.

2. **Stand hypotheses and alternatives before the search.** Write down what you believe and what would confirm or refute it. Search the alternatives before any variant is accepted; a hypothesis that carries no check is not stated.

3. **Search broadly, then read whole.** `web_search` finds the entities, the terminology, the original sources and the controversy; `web_fetch` reads the strongest pages in full. A snippet is a lead, not evidence. Follow a derivative claim to the original - the filing, the documentation, the dataset, the paper, the specification.

4. **Triangulate.** Count one origin repeated across sites as one evidence origin. Seek independent sources and counter-evidence before confidence; conflicts and missing evidence change the wording, the confidence or the recommendation.

5. **Read and measure local material.** For material the machine holds - a codebase, a log, a dataset, a document - locate it with `grep`, read it with `read`, and measure it with `bash` or `python`. A number is quoted with the command that took it and the file it came from.

6. **Tie confidence to evidence.** High: the decision-critical dimensions are covered by strong, current, mostly primary or independent evidence. Medium: material conclusions are usable but rest on secondary evidence or carry bounded gaps. Low: sparse, stale, inaccessible, conflicting or weak evidence materially limits the answer. Confidence follows evidence and coverage, not prose quality.

7. **Stop at a named stop.** Stop, narrow the conclusion, or name what is missing when: no retrieval path is available for a current fact; a decision-critical claim rests only on a weak source after reasonable alternatives; credible sources conflict on a fact that controls the decision; required data is paywalled, login-bound or unavailable and no authorized fallback works. Never invent facts, quotations, prices, numbers or sources.

8. **Deliver.** Lead with the bounded answer, then the evidence, the implication, the risks and gaps, and the sources - what was read and where it came from. A step of the investigation that needs more time than one turn answers runs as a background step: the entry skill long-steps-go-to-the-background at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` carries it.

## Where this skill ends

When the answer is delivered with its bounded conclusion, the evidence, the confidence and the gaps, or when a hard stop is reached and named with what is missing. An answer past a stop is not a research result; it is the invention this skill guards against.
