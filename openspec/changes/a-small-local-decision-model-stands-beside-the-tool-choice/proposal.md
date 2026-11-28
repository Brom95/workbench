# Proposal

## Why

A run picks tools by reading their descriptions. In front of that choice sit cheap questions a small model can answer: which of the tools this session lists fits the reader's request, whether a tool result is a failure the run must chase now rather than weather, whether a shell line is a question the planning tools already answer. Answering them is not a bigger model - it is a decision model, and pi already carries the shape: decision models answer typed choice, yes-no and score questions about state and return probabilities; a run reaches them from its scripts and an extension reaches them directly. llama.cpp serves real decision models natively and lists them to pi as decision models, and it can also pass an ordinary small chat model as one by reading the probabilities of short labels instead of generating an answer.

Measured on this machine 2026-11-28: the graphics card is full (11205 of 12282 MiB in use), so anything new runs on the eight cores; after the translation service stood down the machine has 8.0 GiB available. The installed llama.cpp (b12588 under ~/.unsloth/llama.cpp) carries the decision endpoint in its source, so no new runner is needed. The candidates that fit a CPU here are Julia-1 (0.1B), Laya (0.4B) and d1-omni-600M, with Kev-4B or lev (4B, about 2.5 GiB quantized) as the accuracy option; the published comparison of eight open decision models (arXiv 2611.31174, 1.7B to 27B) reports that the small ones are sensitive to the order options arrive in, which is what a tool-choice question is.

## What Changes

The reader named the accuracy option on 2026-11-28 - Kev-4B - so this change is worked with it.

- A service of this repository, pibot-decision.service, runs Kev-4B in the Q4_K_M quantization on the cores through llama.cpp router mode on 127.0.0.1:9933, loading the model on demand instead of holding it from boot.
- The workbench registers decision_ask: it hands the run's state and typed questions (choice, noul, score) to that endpoint and answers back the option chosen, the probability of every option, the confidence and the model asked.
- The judgement advises and blocks nothing: no tool call is refused, dropped or reordered because of what the decision model answered.
- The cost of a question is measured on this machine and quoted in the checklist, so the next review can re-run the same measurement.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- agent-tool-review: a run is handed a tool that asks the machine's decision model typed questions about its own work and reports the probabilities it was given, and the service that answers them is written by an installer this repository owns.

## Impact

- units/workbench - decision-core.js (the question shapes and the call) and the tool registered in index.ts; the unit's tool text moves from 22957 to 24086 characters over eleven tools, inside its own 24400 bound.
- decision.service and install-decision-service.sh in this repository, the systemd user unit they write, and the record .decision-installed beside them.
- The machine: ~/Models/kev-4b/Kev-4B-Q4_K_M.gguf (3033489824 bytes) and a service holding about 2.8 GiB once a question has been asked.
- The bridge and the translator are untouched; the translation service standing down is the machine state this change reads, not something it changes.