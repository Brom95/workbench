# Design

## 1. The question carries tool names, not their text

Names only measured 15/20 right first pick in five option orders (catalog order and four named shuffles), the right tool inside the top 3 in 20/20 in every one of them, median 1.29 s, 171 input tokens. Names plus each tool's one-sentence description measured 14/20 in catalog order and 17/20 in a shuffled order, at median 11.95 s and 1 472 input tokens, because the decision endpoint answers in one forward pass over the whole option set and the machine is on the cores. The descriptions bought no measurable gain for the pick and cost nine times the time and the tokens. The pick is asked with names.

## 2. The answer is a top three with probabilities, and it gates nothing

A first pick is right about three times in four. Reporting the pick with the runners-up and their probabilities costs the run nothing to read and removes the round-trip a wrong first pick would cost, so the half answers with three names and their numbers. The standing rule from a-small-local-decision-model-stands-beside-the-tool-choice holds: no tool call is refused, dropped or reordered on the model's word.

## 3. The misses are same-family confusions, and that is what the next measurement has to price

Every miss in the 20-task reading landed between tools that answer nearly the same job: openspec_read against openspec_work, read against bash, journal against bash, ast_grep_search against pi_lens_activate_tools, openspec_update against bash, effective_config against lens_diagnostics. Names that already say the job are also the names that sound alike. So the deferrable set cannot be chosen by text length alone: the eight tools carrying the most text today (openspec_read 4 013, openspec_work 2 747, ask_user_question 2 503, journal 2 349, restart_host 2 007, openspec_write 1 820, agent_files 1 742, openspec_change 1 567 characters) hold 18 748 of the 31 337 listed characters - 60% of the standing tool text - and four of them sit in the family the picker confuses. The row that names the deferrable set measures the picker per family before anything is withdrawn.

## 4. The text arrives with the tool that was picked

pi separates the two jobs the descriptions were doing. A tool registered with `exposure: "deferred"` is not declared to the model and is not listed by codemode; a loader activates registered names with `pi.setActiveTools()`, and the docs state that the model receives the complete updated tool list on the immediately following request. So the standing text can shrink to the tools a run cannot decide without - the picker, the loader, the read-edit-write trio, and whatever the family measurement says must stay - while a picked tool brings its whole contract with it when it is activated. A transition costs a tool-list delta appended before the next request, and providers that cannot represent a transition get a full transcript checkpoint, which can invalidate the cached prefix: the live reading measures that on this machine rather than trusting the docs.

## 5. A figure is quoted over orders, never over one run

The sentences variant moved 14/20 to 17/20 between two option orders. The measurement script takes a named shuffle seed, and every figure this change quotes comes from a stated set of orders with its spread, in keeping with the standing rule that a check whose verdict changes between runs is a defect in the check.
