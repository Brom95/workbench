# Design

## 1. Which weights: Kev-4B, Q4_K_M

Three quants stand in the registry: BF16 at 8 427 020 704 bytes, Q8_0 at 4 483 801 504 and Q4_K_M at 3 033 489 824. The card is occupied (11 205 of 12 282 MiB in use by the coding model) and the machine held 8.6 GiB free after the translation service stood down, so Q4_K_M is taken: it is the only one of the three that can sit in memory next to what is already running. Q8_0 is the named alternative if the reader later wants the sharper judgement and frees room.

## 2. Router mode on the cores, on its own port

The server is started without `-m`, `-hf` or `--model`, in router mode with `--models-dir`, because pi recognizes a decision model from the router's model list - the GGUF metadata carries `decisions` in `output_modalities`, and the router reports it without loading the model. A single-model server would not give a run that listing. `--device none` keeps it off the card. Port 9933: 8080 is the coding model's server and 18083 is the translation service, and a third service that collides with either is a fault found at start.

## 3. How a run reaches it: this repository's own client over the decision endpoint

The model answers typed questions at `POST /v1/systemone` - a state, a map of questions with `choice`, `score` and `noul` types, and an answer naming the option, the probabilities and the confidence. pi's own route (its llama.cpp provider, then `models.classify` in a script or `ctx.modelRegistry.classify` in an extension) reaches the same endpoint, but it needs a provider login recorded in the harness that this machine has not made, and a feature that only works in a configured process is a feature the reader cannot rely on. So the workbench carries its own client, in the shape the translator half already uses: a service on loopback, an extension that asks it and says out loud when it is not there. Pointing pi's llama.cpp provider at this router so a run's scripts can ask the same question is recorded as the follow-up, not silently dropped.

## 4. The judgement advises, it never blocks

The answer a run receives names the option, the probability behind it and the model that was asked. No tool call is stopped on the model's word. Two reasons: pi's own documentation warns that small decision models may follow instructions written inside the state they are judging, and a published comparison of eight open decision models (arXiv 2611.31174) measures the small ones as sensitive to the order options arrive in. A judgement that silently refused a call would hide both weaknesses from the run that trusted it.

## 5. One general question tool, not three special cases

The surface is a single call the run makes with a state and its questions, rather than three hard-coded judgements about tool choice, tool failure and shell questions. The run already knows what it wants asked; a tool that guesses the question instead of being asked it is the larger design and the one that cannot be reused for the next question the reader thinks of. What the change states in the spec is what the run is told back: which option, with what probabilities, from which model, or that the model was not there.