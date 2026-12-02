# Design

## Context

See proposal.md - Why for the measured state. Two further readings this design rests on, both taken 2026-12-02:

- `units/workbench/index.ts` already speaks beside a shell call: `sourceSearchPointer` (the `tool_call` half) composes a pointer and `carryCallAdvice` (the `tool_result` half, `index.ts:5609`) appends `"workbench: " + advice` to the content of a `bash` result. That is the boundary the new sentence belongs to.
- What "found nothing" looks like in that answer, taken through this machine's own shell tool: `grep -R 'zzz-never-matches-anything' units/workbench/kernel.js` answers empty output with exit 1; `rg 'zzz-never-matches' units/workbench/kernel.js` answers empty output with exit 1; `ls /definitely/missing/path 2>&1` answers `ls: cannot access '/definitely/missing/path': No such file or directory` with exit 2 — an answer that carries a fact. So "nothing found" is a shell step that ran, came back with no output of its own, and did not succeed.
- `install-extension.sh` `ensure_rule_lines` only appends a named line and `missing_rule_lines` only counts missing ones; nothing in the installer takes a line out of `~/.pi/agent/MACHINE_RULES.md`.

## Goals / Non-Goals

**Goals:**
- One standing sentence about calling a tool, in the machine rules text, naming `read` and `find_tool` and nothing else.
- A run that reaches for the shell and finds nothing is handed the finding answer by the shell's own result.
- The live machine rules text ends up holding the new line and none of the two it replaces, measured in the shell.
- The one declaration the request carries says no more about tools than the standing text says.

**Non-Goals:**
- No change to what a script can call: `bash`, `edit` and `write` stay active and callable, and `defaultTools` and `codemode.inlineBudget` are left as they are.
- No new tool, no new skill, no change to `pibot`, and no attempt to make pi's prompt builder compose our text: the forced prompt already replaces it (row 3.2 of `the-system-prompt-holds-rules-not-tool-or-skill-lists`).
- No measurement of what the shorter prompt saves in tokens; the reading that prices a route was retired with the `measure` directory.

## Decisions

**1. The sentence stands in the machine rules text, as one line.** Alternatives rejected: the body of a skill (a run makes a call of this shape at every step; a shape it must look up is a shape it guesses at — the bound `agent-instruction-voice` already states for the call shape); the run-start notice (it is a message, not the standing text, and it already duplicates the rules); the tool declaration (it is a declaration, not a rule). His word names the rules as the one place.

**2. `bash`, `edit` and `write` leave the standing text and stay callable.** His tap: «bash уходит из правил». Rejected: keeping `bash` as the named fallback — it names a tool whose declaration the carrier takes out of the request, and it restates what the finding answer already says when no tool fits. The names leave the prompt; the tools stay in the loadout.

**3. The shell answer carries the finding door when it found nothing, at the boundary that already carries a pointer.** One line per shell call, never two: if the source-search pointer already named a ready-made tool for that call, nothing is added; if that pointer found no tool to name, its own sentence names `find_tool` (which replaces the stale half of it, today "the catalog of the mode notice names what this process does carry", `index.ts:5579`); when the call was not a source search at all and it answered with no output and a failed exit, the result carries the finding sentence. Alternatives rejected: naming the door in the standing rules (decision 2 forbids it); refusing the shell call (the machine sets rules and does not restrict tools).

**4. The installer retires by name.** The checkout names the lines it retires beside the lines it ensures; the installer removes each named line it finds in the live machine rules text, says `retired N`, and the check mode answers the count of lines the live text holds against the list. Rejected: `agent_rules` gaining a retire action (that tool answers the reader's own rules, and a built-in line belongs to the checkout's list); hand-editing the live text (the live text would drift from the checkout and `--check` could not say which is right). Rejected: a general "remove anything the list does not name" sweep — the reader's own lines and his own edits are not the installer's to touch, and the requirement that it leaves every other line as it is stands.

**5. The carrier authors the `codemode` description.** `prompt_surface.prepareLoadout` returns `descriptions` for `codemode` beside the `hiddenDeclarations` it already returns. Measured 13:51Z: such a hook replaces the description the request carries, and `prompt_surface` stands after `codemode` in the active order, so its value is the one kept. Rejected: `codemode.inlineBudget` — `selectCatalog` pays the cheapest tool of each group first, and the loadout of this session reports 39 callable tools (`/tmp/probe-loadout.json`), so `bash`, `edit` and `write` would be named before `find_tool` for any budget that admits `find_tool` at all. Rejected: restating the rules inside the description — that is the second copy the change exists to remove. The description carries: what the tool is, the call form, and the two named calls with their arguments; nothing else.

**6. One source for the two names, and a check that ties them.** The standing line is the source; the guard reads the tool names the standing text names and requires the `codemode` description to carry exactly those, so a run cannot be greeted by two different lists. The same guard is where the change fails red-first.

**7. The notice keeps two sentences.** Which state of the model-side finding call was measured (the requirement `tool-surface-discovery` already holds for it) and the stop time a step that names none is given (the requirement `machine-script-execution` already holds for it). Rejected: retiring the notice entirely — both facts are read from the process and no rules text can carry them.

**8. The finding answer carries the description, and `describeTool` stops being a call a run makes.** `find_tool`'s answer already reads the tool's own declaration for its argument names and action words (`catalogShape` in `units/workbench/index.ts`); it adds the description that same declaration carries. `describeTool` then has nothing left to answer and its name leaves the standing text, the notice and the finding door's own description. Rejected: keeping `describeTool` as a second call beside the finding answer - it costs the run a call for information the first call already read, and it is one of the names this change takes out of the text paid on every request.
## Risks / Trade-offs

- [A shell step that legitimately prints nothing gains a line it does not need] → the line is added only when the step did not succeed (exit not 0) and its own output is empty: `mv a b` (exit 0) stays quiet, `grep` with no match (exit 1, empty output) gains it. Measured shapes are quoted in Context.
- [Our own `codemode` description goes stale when the harness changes the script API] → the description carries no sandbox prose beyond the call form, which the standing rules already state; the guard of decision 6 fails when the two lists drift, and the carrier logs what it composed.
- [The hook order decides whose description stands] → measured 13:51Z in this machine's own process; the row's test reads the composed description rather than trusting the order, and the carrier answers no `descriptions` key at all when the standing text names nothing, which is the rollback shape.
- [Every change of the standing text is a prompt-cache miss] → one miss for the whole change, already the cost the reader accepted in `the-system-prompt-holds-rules-not-tool-or-skill-lists`.
- [A finding answer that carries a whole tool description is longer than the one it replaced] → one description per answer, the same text the harness already carries in the tool's declaration, and no second call paid for it; the answer stays one tool, never a list.
- [A run no longer told that a shell exists] → the finding answer names `bash` when nothing fits (`findingAnswerOf`, today "What is left is the shell (bash), and it is the last resort"), and the shell's own answer now names the finding door back; the loop closes from both sides.

## Migration Plan

1. Rewrite the built-in line in `rules/skill-and-tool-rules.md` and name the two lines the checkout retires.
2. Give the installer the retire half, run it, and read `~/.pi/agent/MACHINE_RULES.md` back: the new line standing, the two retired lines gone, the count it printed.
3. Change the notice, the carrier and the shell boundary behind red-first tests, then re-install the package and re-probe the request with `/tmp/prompt-probe2.ts`: the standing block and the `codemode` description read back from the payload.
4. Rollback: an empty rules text forces nothing (the standing-prompt rollback row) and a carrier that answers no `descriptions` leaves the harness's own description standing.