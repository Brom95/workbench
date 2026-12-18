# Design

## Decision 1 - the cut, not a segmenter

The four query-word sites of units/workbench/index.ts (lines 4508, 4574, 4670, 4692) and the tokenizer of units/workbench/discovery.ts split on `/[^a-z0-9]+`, dropping every non-Latin letter. The fix makes the cut script-agnostic - `/[\p{L}\p{N}]+/u`, letters and digits of every script kept - with one shared terms reading in index.ts and the same cut in discovery.ts's `tokenize()`. No segmenter is added: stemming stays English-only, and a Cyrillic question ranks what its own terms match - Latin tool words inside a Russian question, or Russian text where any exists. The honest no-match then travels as the no-tool answer naming bash, which is what the surface holds, rather than a refusal claiming no work was named. `normalizeName` stays ASCII: it renders JavaScript identifiers, where Cyrillic is no character.

## Decision 2 - a global is not a call span

The call-span guard reads backtick spans carrying `tools.<name>(` (units/workbench/kernel.js, standingCallSpansOf) and script-door-description.test.mjs holds the list of nine whole. The four new lines name globals - `text()`, `console.log`, `image()`, `exit()`, `store()`/`load()` - and bounds, none of which is a `tools.` span, so the nine-span reading stands unchanged. The new guard holds the four facts by their sentences instead: the globals line, the options bounds, the failed-script line, the limits line.

## Decision 3 - the lines join the call-shape part, not the rules text

The globals and bounds stand in CALL_SHAPE_LINES of units/workbench/standing-prompt.js, the one place the standing text and the script door's description are composed from. The machine rules text keeps no copy: the research rule line gains only its clause, and the composed part carries the procedure. The entry-skill body bound (8000 characters) stands; the research skill body is measured against it after the step is added.

## Decision 4 - the live reading waits for the install

The installed copies live at ~/.pi/agent (packages/pi-workbench, MACHINE_RULES.md) and are written by install-extension.sh from this checkout. The checkout work closes on the guards; the live Cyrillic ranking is measured against the installed copy after the installer runs, in a session started after it - a restart is the reader's word, not the run's.
