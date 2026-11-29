# Design decisions

## 1. A sweep that names candidates, not a linter that deletes them

The repository already refuses to delete by rule of thumb (`measure/temp-roots-sweep.mjs` sweeps temp roots, nothing else). A sweep that deleted files would need a definition of "unused" that a name scan cannot give: a fixture is named by nothing because its test finds it by path; a measure is run by a person typing its name; a test file is discovered by the runner. So the sweep prints candidates with the kind of file and the reason no name was found, and the removal is a row with its own measurement. Rejected: a lint rule in `bun test` that fails when a file is unreferenced - it would fail for every fixture and every manual measure, and a check that cries at everything is not read.

## 2. The scan is a name search, and its limits are printed with its answer

The scan asks whether any other tracked file contains the file's name. That misses a file used only through a computed path, and it counts a mention in a comment as a use. Both are said in the answer, per candidate, so the next run can disagree with a candidate on facts rather than on taste. Rejected: importing a dependency-based tool (`knip` for TypeScript, `staticcheck` for Go). Neither is installed here, both need a config the machine does not have, and the thing being judged is a mixture of markdown, shell and Python that no linter in either family reads.

## 3. Probes die with the change they measured

The probes left in `measure/` and `units/workbench/` are what a finished change used to see a fact once. Kept, they read as live machinery: `rules-mid-run-probe.mjs` looks like a standing probe of the rules path, and it is not one. The decision is that a probe written for a row is removed by the row that closes it, and the fact it measured is quoted in that row's evidence - where the fact already has to be. Rejected: a `measure/archive/` folder. A measure that is not run and does not say so is dead weight with a tidier name.

## 4. The skill offer is measured in prompt characters, because that is what is paid

Reuse of a skill is not the only cost: the offer itself - name, description, path - stands in every request. The standing measure counts offers, opens, and characters per run; this decision is to put the characters in the same answer as the counts, so a run can be told "this skill costs 4775 characters of every request and four of them were opened in no session of the window". Rejected: an automatic drop of a never-opened skill. Four skills offered by the pi-lens package and never opened are still being *followed* - its guidance arrives inside the tool answer - so the number is an argument for a decision, not a trigger.

## 5. The project root is in scope, the bridge's Go code is not

Above the two stores stands a directory with one file no tool of either store names. That file is this sweep's business because no other store would claim it. The 549 Go functions of the bridge with no call in the tracked tree are its own: the answer needs Go-specific reachability (test functions are called by the runner, methods of the pi client are its RPC surface) and it belongs to the bridge's capability about its own layers. Rejected: one change sweeping both roots - the two roots validate different things and the project keeps OpenSpec inside the units.
