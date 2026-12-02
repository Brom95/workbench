## Context

See proposal.md - Why. The current state read in this run: the machine hides every tool declaration but the script tool (`units/workbench/declaration-carrier.js`, `KEEP_DECLARED = "codemode"`); `agent_files action=counts` answers 17 tools registered by this extension and 1 declaration shown to the model; the finding tool ranks a surface that does not contain `read`, `write`, `edit` or `bash`, while the script tool's own `ALL_TOOLS` and `searchTools` do (38 tools measured).

## Goals / Non-Goals

- Goal: the four tools a run reaches every step - `read`, `write`, `edit`, `bash` - are discoverable through the finding tool the standing rules name, in an order that fits the work asked.
- Goal: an answer for work nothing fits carries what its ranking reached, not only the fallback.
- Non-goal: restricting any tool. `bash` stays callable and stays named.
- Non-goal: rewriting declarations owned by the harness.

## Decisions

1. **Rank over what the script tool reports.** The pool is the tool set the script tool itself enumerates (`ALL_TOOLS`, `searchTools`), not the declarations shown to the model. Fact read: with 1 declaration shown to the model, a finding tool that ranks shown declarations cannot reach `read` or `bash`. Alternative rejected: a hand-written alias list of the four standard tools - it ages with the loadout and answers only the four names the reader happened to name.
2. **Fit rather than vocabulary.** Candidates are ordered by the shape the query names (a file's contents, a file write, a file edit, a directory listing, a command) against each declaration's own verbs and argument names, and each shown name carries the declaration line that made it fit. Rejected: a fixed priority table (`bash` above `python`) - it answers only the queries its author foresaw.
3. **Third-party declarations are read, not edited.** `describeTool("bash")` measured in this run: its description names a command, its truncation and its temp file, and no listing verb. A runner is therefore reached as a candidate class and named when reached; its words are left to its owner. Rejected: keyword-stuffing `bash`'s description - the next upstream update erases it.
4. **The fallback stays, with company.** The answer for work nothing fits keeps `bash` and adds the reached-but-unshown candidates the finding tool already prints elsewhere ("Ranking reached 7 candidates ... Passed over: ..."). Fact read: `searchTools("list files in a directory")` ranked 8 candidates and left `bash` out - the defect is the order, not the fallback sentence.
5. **No rules-text edit.** The explore rules out touching `pi-workbench/rules/skill-and-tool-rules.md` line 42 ("... does the run take the shell or a name it remembers"): the reader's word of 2026-12-02 makes the shell acceptable, and that text is paid in every request while the fix belongs to the finding tool.
6. **The naming word reaches the vocabulary this change owns.** "Door" is kept out of everything this change writes: its artifacts, its spec delta, the sentences the finding tool prints, and the names in the code it touches. The standing requirement "The script door carries the tools the standing text names" is left where it stands - it belongs to another capability's text and no row of this change rewrites it.

## Risks / Trade-offs

- [A tool the finding tool names is deferred in the harness and is not callable model-side] -> the answer carries the call form the standing rules already name (`await tools.read({ path: "..." })`), so a named tool is reachable from a script.
- [A 38-tool pool buries this repository's own tools] -> the bound of three shown names stays, and the reached count and the passed-over names are printed.
- [Ranking quality cannot be judged from one record] -> the red fixture is quoted from the named session record with its queries and reached counts, not written from memory.

## Open Questions

- Whether a standing measure over recorded queries follows this change. Answerable after the first window of real answers, without changing the specs or the row breakdown.
- What the pool actually holds is measured 2026-12-02 through the finding tool's own `action: "surface"` answer: 35 tools this process reports outside the unit, among them `read`, `write`, `edit`, `bash` - each reported as a bare name with no parameter list, which is why the ranking fix carries such a name bare and its shape stands in `TOOL_SHAPE_EXCEPTIONS`, read off the declaration with `describeTool` the same day.
- The same surface answer reports `ls`, `grep`, `find` and `powershell`, hidden from the model, and none of them carries a work group: the directory-listing query reached `bash` alone. Whether they join the catalog is a question this change leaves open.
