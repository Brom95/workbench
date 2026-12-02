# Proposal: The Verify line leaves the checklist

## Why

Every row of every checklist in this store carries a Verify line written before the work begins: the measurement the row promises to run when it closes. The line is paid four times over - written by the author of the checklist, quoted back by every refusal about the row, printed in the answer that reads a change, and obeyed as a second specification beside the row's own sentence. The machine stopped measuring composed text on 2026-12-02, and the reader's word of the same day retires the line as well: «Удаляем Verify, он больше не нужен», scope «Везде». What stays is what a row carries when it closes: the evidence line naming what was measured.

## What Changes

- A checklist row is its own sentence and, once closed, its evidence line. No Verify line is written, required, quoted, or printed anywhere in live work.
- `openspec_write` action `row` stops taking a `verify` parameter and stops quoting a Verify line in its refusals; a row call still names the files it touches or the note it carries.
- `openspec_close` still refuses a tick that carries no evidence, and its refusal names the row, what was missing, and the call to send instead.
- The answer about a change lists its open rows as rows, without criteria the file does not hold.
- The row reader in `units/workbench/openspec-core.js` and the places in `units/workbench/index.ts` that carry a row's criterion stop treating an indented block as the row's criterion; a measured note under a closed row stays what it is.
- Three requirements of `openspec-workflow-access` and one requirement of `agent-tool-review` are rewritten or removed.
- The skills that teach the Verify line - `openspec-pipeline`, `openspec-artifact-writing` with its examples, `appeal-to-the-reader`, `review-agent-tools` - drop that teaching and keep the evidence rule.
- The live checklists of this store lose their Verify lines (10 rows in `the-rule-the-readers-word-is-written-by-its-own-tool`, 13 in `the-machine-stops-measuring-its-runs`), keeping every tick and every measured note they carry.
- The guard suite that asserts the Verify line's behaviour (29 files under `units/`) is brought onto the new shape in place.

## Capabilities

### New Capabilities

None. The work belongs to `openspec-workflow-access`, the capability that owns how a change is written, read and closed.

### Modified Capabilities

- `openspec-workflow-access` - what a row carries, what a close demands, and what the answer about a change prints.
- `agent-tool-review` - the refusal a repeated call meets, which today quotes the row's Verify line.

## Impact

Code: `units/workbench/openspec-core.js` (the row reader), `units/workbench/index.ts` (the row action, the close refusal, the change answer, the parameter declarations), the four skill files and `skills/openspec-artifact-writing/examples.md`, `rules/skill-and-tool-rules.md` where a line names the removed line, and `install-extension.sh` re-installing the shipped skills. Guards: 29 test files under `units/` name the Verify line today. At archive the delta removes one requirement and modifies three.
