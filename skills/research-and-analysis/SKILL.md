---
name: research-and-analysis
disable-model-invocation: true
description: Any research the run works - a search, a read, a measurement or a run it does, for an answer it owes or for a decision it makes, in a checkout, in a document or in the world - is worked as an investigation with hypotheses before the search, sources read whole, and confidence from evidence. Use when a run works research, or when a run is asked to investigate.
license: MIT
compatibility: Any project whose agent researches through tools of its own.
metadata:
  author: brom
  version: "1.0.0"
---

# Research and analysis

## When this skill applies

The research the run works stands this work out - a search, a read, a measurement or a run, for an answer it owes or for a decision it makes: a fact of the world, a comparison read out of a checkout, a claim to be checked, a codebase, a log, a dataset or a document. The size of a question does not stand this work out: a comparison read from several files is this work as much as a fact of the world. The run's reading of whether its material is held stands the work out no more than the size of the question does - a run does not read its own material as already held to pass this opening by. What stands it out is work the reader named - a step that reads, measures or runs a file to carry out the work it was told to do and owes no answer of its own - and a step that only runs an existing command.

## What following it consists of

1. **Frame the question.** Name the decision the answer serves, the entities, the period, the geography and the scope, and what could change the answer. State the assumptions you proceed on when a scope question would cost the reader a round trip and the answer does not turn on it.

2. **Stand hypotheses and alternatives before the search.** Write down what you believe and what would confirm or refute it. Search the alternatives before any variant is accepted; a hypothesis that carries no check is not stated.

3. **Search broadly, then read whole.** `web_search` finds the entities, the terminology, the original sources and the controversy; `web_fetch` reads the strongest pages in full. A snippet is a lead, not evidence. Follow a derivative claim to the original - the filing, the documentation, the dataset, the paper, the specification.

4. **Triangulate.** Count one origin repeated across sites as one evidence origin. Seek independent sources and counter-evidence before confidence; conflicts and missing evidence change the wording, the confidence or the recommendation.

5. **Read and measure local material.** For material the machine holds - a codebase, a log, a dataset, a document - locate it with `grep`, read it with `read`, and measure it with `bash` or `python`. A number is quoted with the command that took it and the file it came from.

6. **Run what the judgement is about.** A declaration, a source reading or a document states intent, not behaviour: a judgement of how a tool, a command or a code path behaves rests on the run itself. Run the tool before the judgement is delivered - a live call, a real query, and when the reader's own use is what the judgement turns on, a question in the language he writes in. A reading that stayed on the declaration is delivered as intent, and says the run was not taken.

7. **Tie confidence to evidence.** High: the decision-critical dimensions are covered by strong, current, mostly primary or independent evidence. Medium: material conclusions are usable but rest on secondary evidence or carry bounded gaps. Low: sparse, stale, inaccessible, conflicting or weak evidence materially limits the answer. Confidence follows evidence and coverage, not prose quality.

8. **Stop at a named stop.** Stop, narrow the conclusion, or name what is missing when: no retrieval path is available for a current fact; a decision-critical claim rests only on a weak source after reasonable alternatives; credible sources conflict on a fact that controls the decision; required data is paywalled, login-bound or unavailable and no authorized fallback works. Never invent facts, quotations, prices, numbers or sources.

9. **Deliver.** Lead with the bounded answer, then the evidence, the implication, the risks and gaps, and the sources - what was read and where it came from. A step of the investigation that needs more time than one turn answers runs as a background step: the entry skill long-steps-go-to-the-background at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` carries it.

## Where this skill ends

When the answer is delivered with its bounded conclusion, the evidence, the confidence and the gaps, or when a hard stop is reached and named with what is missing. An answer past a stop is not a research result; it is the invention this skill guards against.
