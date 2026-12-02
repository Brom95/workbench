# Design

## 1. Both live texts take the catalogue form

The reader's word names the shape for both texts, so the machine text and the reader's own text hold route lines only: a line names one situation and the one entry skill that carries it, by the full path of the file a run opens. `session-skill-selection` already requires that form for the machine text and forbids a second skill for one situation. What this change adds is that the same form binds the reader's text, and that the machine text keeps exactly two lines beside its catalogue: the codemode script line and the `read` call shape.

## 2. The detail moves into the bodies the routes name

A sentence about a procedure lives in the body that carries the procedure. A rule sentence is never written into a skill file by the rules tool (`reader-instruction-routing`), so each moved sentence is a row that edits the skill it belongs to: the kinds of rules, how a rule is kept and where a rule stands go to `place-the-instruction` together with the reader's remark about the catalogue form; the Russian appeal vocabulary and the reading for declension and agreement go to `appeal-to-the-reader`; the closing of a row that removes a thing goes to `openspec-pipeline`, which carries the stage gates; the statement that a run is not stopped by the size of its own context goes to `long-steps-go-to-the-background`, which carries the bounds of a step.

## 3. The duplicate-route reading covers both texts

Today the reading that names a situation carried twice reads only the machine rules text - `routeDuplicatesOf` in `units/workbench/kernel.js`, reached from the composed standing text in `units/workbench/standing-prompt.js`. With two catalogues a situation can be named once in each text and still be named twice for the run, so the reading is extended to both live texts. No new instrument is built.

## 4. What was rejected

- Merging the two texts into one: the machine reads exactly two watched texts at the agent home (`rules-reach-a-running-session`), and the reader's text is his to write.
- Keeping detail sentences in the rules texts beside the routes: it keeps the double reading the reader named as the defect, and it grows the standing text every request carries.
- Writing the moved sentences with the rules tool into skill files: refused by `reader-instruction-routing`; a skill body moves through a change.

## 5. Bounds move only with a new measurement

The composed machine rules text and the own body of an entry skill stand under measured bounds held in guards (8 000 characters for an entry body, measured 2026-12-02). A row that changes a text a guard measures re-measures it and names the figure in its evidence; a bound is never moved to make a guard pass.

## 6. Guards that move with the list

`installer.test.mjs` holds the named rule lines of `rules/skill-and-tool-rules.md`, and `code-rules-stand-in-one-route.test.mjs` holds the one code route and the full path each route line carries. Both change with the catalogue because the use case they state - which lines the machine rules text carries - changes. Guards over unrelated work are left alone. Measured on the way: no `installer.test.mjs` exists in this checkout; the guards over the list are `code-rules-stand-in-one-route.test.mjs`, `finding-answer-names-one-tool.test.mjs`, `rules-carried-in-the-prompt-section.test.mjs`, `rules-from-its-own-home.test.mjs` and `rules-have-one-source.test.mjs`, and they are what moved with the list.

## 7. No retirement mechanism is built

`install-extension.sh` appends the lines the list names and never removes one. A rule line leaving the live machine rules text is removed in the shell by the row that retires it and read back as gone - `grep -Fxq` answering no match and the rule-line count taken from the file - which is how the machine closes a row that removes a thing. Building a removal mechanism into the installer would be a behaviour this change was not asked for and no requirement names.

## 8. A body passing the bound splits, and the tree goes as deep as it needs

The bound an entry skill's own body stands under is 8 000 characters (`ENTRY_SKILL_BODY_BOUND`, measured 2026-12-02). Three skills a route line names passed it - `openspec-pipeline` 14 041, `session-harness-analysis` 8 617, `review-agent-tools` 14 412 - and the reader's words of 2026-12-02 settled what to do: «Разделяй openspec pipeline» and «Ты можешь делать дерево навыков таким глубоким, каким только потребуется». Each split keeps in the entry the order, the gates and the route table naming its children by full path, and moves into a child the parts answering one situation of their own. The split is not a rewrite: the moved sections are carried word for word, and the entry keeps no copy.

## 9. A leaf named only inside an entry skill stands outside the bound

`openspec-artifact-writing` (13 121) is named inside the `openspec` entry skill and by `openspec-pipeline`, not by a route line, so it is a leaf read once when a run opens the file and the bound does not guard it. It was left whole on purpose; naming it in `ENTRY_SKILLS` would have made a guard fail over work this change does not do.
