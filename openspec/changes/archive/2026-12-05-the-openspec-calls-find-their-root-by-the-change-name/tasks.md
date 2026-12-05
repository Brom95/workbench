# Tasks

## 1. The resolution stands in the one door

- [x] 1.1 The red-first test states the resolution: a writing call above two roots that names a change one child holds works in that child, and a change no child holds or two hold leaves the refusal standing
  Measured 2026-12-05: Measured 2026-12-05, red first against the resolution-less door: three cases appended to units/workbench/change-tool-root.test.mjs over a fixture cwd holding two child roots - bun test --timeout 30000 -> 5 pass, 1 fail. The positive case fails on the refusal as it stands («the call was refused above the roots although exactly one holds the change it names»), and the two negative cases - a change no child holds, a change two children both hold - pass against today's refusal and must still pass after row 1.2.

- [x] 1.2 rootNamed reads the change a call names and resolves the child that holds it, the refusal standing for every other call
  Measured 2026-12-05: Measured 2026-12-05, after the resolution stood in rootNamed: bun test --timeout 30000 units/workbench/change-tool-root.test.mjs -> 6 pass, 0 fail. The positive case works in the child that holds the named change; the two negative cases keep meeting the refusal; the five older cases of the file stay green. The name is read as one path piece - a name carrying a separator or leading a dot is no name and leaves the refusal standing.

## 2. The gate and the install

- [x] 2.1 The whole suite and the typecheck answer over the final code
  Measured 2026-12-05: Measured 2026-12-05 over the final code: bunx tsc -p tsconfig.json -> no error; bun test --timeout 30000 -> 702 pass, 0 fail, 702 tests across 108 files [17.33s]. The one old case that met the new contract was rewired with it, named in the edit: workbench.wiring.test.mjs held «writes nothing until one is named» for a write above two roots naming a change one child holds - that case now states the resolution (the write works in the child that holds the change) beside a write naming a change no child holds, which still meets the refusal.
- [x] 2.2 The installed copy is re-installed and its record read back
  Measured 2026-12-05: Measured 2026-12-05: ./install-extension.sh --force -> package rewritten, declaration standing; ./install-extension.sh --check -> no differs line (declared, rules 0 missing, settings 0 to write). Record read back: .installed-record holds f3de41e4... for units/workbench/index.ts and sha256sum of the installed file matches.