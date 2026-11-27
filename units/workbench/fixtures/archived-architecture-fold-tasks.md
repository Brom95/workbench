# Tasks

> Fixture copied row for row (label and Verify line, Measured evidence notes left out) from
> pibot/openspec/changes/archive/2026-11-27-the-architecture-document-folds-into-the-specs/tasks.md
> - 11 rows, all closed. A fixture counts rows, not evidence.

- [x] 1.1 Read the seven headings of ARCHITECTURE.md against the specs and name, heading by heading, which facts exist
  only in the document.
  Verify: this row is a measurement, not a test. It quotes the byte size and the seven headings of ARCHITECTURE.md, the
  requirement counts of the specs each heading is about, and for each heading either the requirement that already holds
  its facts or the fact no requirement states.

- [x] 1.2 The delta and the proposal name only what the fold actually touches.
  Verify: openspec/changes/the-architecture-document-folds-into-the-specs/specs/ names the capabilities whose requirements
  gain the moved facts, the proposal's Impact names the files that change, and any claim the proposal makes about a build
  file or a command is corrected to what this repository actually has; strict validation of the change answers valid.

- [x] 2.1 The transitional edges and the reason each is signed for stand as requirements of layer-boundaries.
  Verify: the requirement text is copied from ARCHITECTURE.md rather than retyped, every edge named there is named in the
  spec with its reason, and a reader who deletes one edge from the spec can point at the row that then fails.

- [x] 2.2 What the composition root decides today stands in the spec that owns the composition root.
  Verify: the facts of that section - which adapters are wired where, and which exceptions carry - are stated as a
  requirement with a scenario naming a wiring the rule refuses.

- [x] 2.3 Who states an ending, and who closes a draft, stands in the spec that owns the ending.
  Verify: the requirement names the two parties and the order between them, with a scenario naming the case where the
  ending is stated and the draft is left open.

- [x] 2.4 The order the drain spends its window stands in the spec that owns the drain.
  Verify: the requirement states the steps in the order they run, and a scenario names the case where a step is reached
  with no time left.

- [x] 2.5 The guard keeps its teeth and reads one table.
  Verify: the added Go test in architecture_test.go fails when an edge stated in the spec is absent from the table the
  guard checks - quoted as the test printed - and answers 0 fail once the two agree; a violating import still fails the
  guard, which is what the archived requirement demands a guard owes.

- [x] 2.6 The agent surface installing as one declared package stands in the spec that owns the machine's layout.
  Verify: the requirement names the package the installer writes, the manifest that names the units that run declares and the record beside it, with a scenario naming a unit that stands loose instead of declared, and the capability it is written into is named in the delta.

- [x] 3.1 ARCHITECTURE.md leaves the tree, and the rules file names the specs as the home of the layer rules.
  Verify: the file is gone, AGENTS.md carries one pointer naming the capability specs that hold the layer rules, and every
  remaining reference to the document in the repository points at a spec instead.

- [x] 3.2 The repository agrees.
  Verify: go test ./... in pibot answers ok for every package with the count quoted, the guard tests of this change quoted
  with their pass counts, and openspec_query strict validation answers this change valid.

- [x] 3.3 The project root's rules file names the OpenSpec roots and which one holds the layer rules.
  Verify: Measurement, not a test: <workspace>/pibot_project/AGENTS.md carries one pointer naming the three roots the stores question answers (pibot, pi-workbench, pi-translator) and saying that the layer rules live in the pibot specs. grep -n 'OpenSpec\|openspec' over that file prints the pointer line, quoted in the evidence, and openspec_project { action: "stores" } prints the same three roots the line names.
