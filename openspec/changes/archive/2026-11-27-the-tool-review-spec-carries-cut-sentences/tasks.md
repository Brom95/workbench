# Tasks

## 1. The guard that sees a cut sentence

- [x] 1.1 Measure the damage as it stands, rather than the one requirement the queue named.
  Verify: this row is a measurement. It quotes the figures the guard printed over the specs as they stood - 51 fragment
  scenarios over 18 requirements, 6 requirement bodies stopping mid-sentence - and one cut body quoted in the words the
  spec itself uses.
  Measured 2026-11-26: Measured, not a test. The guard, run over the specs as they stood (node --test units/workbench/spec-shape.test.mjs, 2026-11-27), recorded: "SPEC SHAPE DEBT: 51 fragment scenarios over 18 requirements, 6 cut requirement bodies" - 39 of the 51 in openspec/specs/agent-tool-review/spec.md over 12 requirements, 10 in openspec/specs/openspec-workflow-access/spec.md over 6, 2 in openspec/specs/tool-surface-discovery/spec.md over 1. The cut bodies, in the specs' own words: "The checklist SHALL reach the text of a tool as well as its shape: the four parts a description owes, A review of the surface SHALL state" and "...what is wrong and, when the CLI states one, what would fix it - within the bound the".

- [x] 1.2 Write the strict checks first and read them fail over the damaged specs.
  Verify: the added cases in units/workbench/spec-shape.test.mjs answered 2 fail over 5 tests, printing lines of the
  shape `scenario "The machine carries the checklist for its own tools - dated note records" repeats the name of its
  requirement` and of the shape `requirement "The wrapper answers in the CLI's own words" stops mid-sentence`, with the
  failure text quoted.
  Measured 2026-11-26: Strict form, no register, run against the damaged specs: node --test units/workbench/spec-shape.test.mjs -> tests 5, pass 3, fail 2. It printed "agent-tool-review: scenario \"The machine carries the checklist for its own tools - dated note records\" repeats the name of its requirement \"The machine carries the checklist for its own tools\" - a heading cut out of the requirement's sentence, not a case" and "agent-tool-review: requirement \"The machine carries the checklist for its own tools\" stops mid-sentence: \" well as its shape: the four parts a description owes, A review of the surface SHALL state\"" - 51 scenario lines and 6 body lines in all.

- [x] 1.3 Land the guard carrying a dated register of the damage it found.
  Verify: `node --test units/workbench/spec-shape.test.mjs` answers 0 fail with the register line printed
  ("SPEC SHAPE DEBT: 51 fragment scenarios over 18 requirements, 6 cut requirement bodies"); the guard fails on a
  fragment count that grows, on a fragment the register does not name, on a register entry whose text is whole again,
  and on a WHEN line naming no case or a THEN line that is a fragment, which stand nowhere in the specs today.
  Measured 2026-11-26: node --test units/workbench/spec-shape.test.mjs -> tests 4, pass 4, fail 0, printing "SPEC SHAPE DEBT: 51 fragment scenarios over 18 requirements, 6 cut requirement bodies". The register is keyed spec|requirement title with an exact count, so a fragment appearing in a clean requirement fails ("new damage"), a count that drifts either way fails ("register and text move together"), and a WHEN line naming no case or a THEN line that is a fragment fails with no register entry available - both stand at zero in the specs today. The whole workbench suite answers 251 pass, 0 fail over 252 tests.

## 2. The tool-review spec is restated whole

- [x] 2.1 «The machine carries the checklist for its own tools» and «A claim about a tool carries where its number can
  be re-run» become whole requirements, split so each states one behaviour inside the 500-character bound, with their
  18 fragment scenarios (13 and 5) replaced by the cases they were cut out of, and the 21 well-formed scenarios they
  carry re-filed under the split requirements.
  Verify: the register loses those two entries and the guard stays green; the restored text is checked line by line
  against openspec/changes/archive/2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them/specs/agent-tool-review/spec.md,
  and no sentence the introducing change stated is missing.
  Measured 2026-11-26: Both requirements are whole and the register no longer names them. The checklist requirement (5 fragments, body ending "the four parts a description owes, A review of the surface SHALL state") became four - «The machine carries the checklist for its own tools», «The checklist reaches the text of a tool as well as its shape», «A review states what the tool surface costs every request», «The repository keeps a budget for what its tool surface costs» - and the measurement requirement (13 fragments) became nine, including «A script call that died is named by the reading that lists its error», which is the one clause of the wrapper-mode sentence that had to split to stand inside the 500-character bound. Every sentence the introducing change stated is carried: the text was compared against openspec/changes/archive/2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them/specs/agent-tool-review/spec.md line by line (the only other change naming these requirements is the archived restatement that cut them), and 18 fragment scenarios - each carrying the WHEN "a run reaches the case the requirement names" - are gone. node --test units/workbench/spec-shape.test.mjs -> tests 4, pass 4, fail 0, printing "SPEC SHAPE DEBT: 33 fragment scenarios over 16 requirements, 5 cut requirement bodies" (down from 51 over 18 and 6); node --test 'units/workbench/*.test.mjs' -> 251 pass, 0 fail; openspec validate --specs --strict -> 11 items, 0 failed. The intermediate red that named the work: after the splice the guard printed "agent-tool-review|A door count names the reading that printed it: 1 fragment scenarios stand here that the register does not name - new damage" and "requirement \"The instrument states the wrapper mode where its two numbers stand\" states its behaviour in 518 characters, over the bound 500" - the scenario was renamed for its case and the 518-character body was split.

- [x] 2.2 The other 10 fragmented requirements of agent-tool-review, carrying the remaining 21 fragment scenarios, are
  restated whole or left in the register with the reason the guard's mark is a false read on them.
  Verify: agent-tool-review holds no fragment scenario and no cut body, and the guard's register names nothing in that
  spec.
  Measured 2026-11-26: agent-tool-review holds no fragment scenario and no cut body: openspec_query's guard prints "SPEC SHAPE DEBT: 12 fragment scenarios over 7 requirements, 3 cut requirement bodies" - every one of the 12 stands in openspec/specs/openspec-workflow-access/spec.md (10) and openspec/specs/tool-surface-discovery/spec.md (2), and openspec validate --specs --strict answers 11 items, 0 failed (it answered 10 passed / 1 failed one edit earlier, with "Requirement \"Prose that prevents what no code can detect stays in the door's text\" should contain SHALL or MUST" - the sentence was given the verb the strict check asks for). Nine requirements were restated in this row - Text meant for another program travels as its own value, The installed surface names the repository it comes from, A check that reads the project's own work files survives the work finishing, Guidance a door gives in prose has a refusal where the rule bites, An archive refuses while a named capability has no delta, The way a run is pointed at ready tools is chosen by a reading, Every agent extension this repository ships is installed checked and retired on its own, One extension composes the surface a run is told about, The installed agent surface is declared where the harness keeps its packages - each body restored whole from the only undamaged copy, openspec/changes/archive/2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them/specs/agent-tool-review/spec.md, and each split into requirements that state one behaviour inside the 500-character bound the guard states; the spec now carries 59 requirements where it carried 31. No sentence the source stated is missing: the one thing kept out of a requirement body is the provenance sentence quoted in full in the commit note for c2f00d1, because a history sentence is not a behaviour and the body was over the bound. Suite: 251 pass, 0 fail over 252.

## 3. The other two specs the guard named

- [x] 3.1 «openspec-workflow-access»: its 3 cut bodies and 10 fragment scenarios restated whole.
  Verify: the register names nothing in that spec and the guard stays green.
  Measured 2026-11-26: openspec-workflow-access holds no fragment scenario and no cut body. Six requirements were restated whole and split - A list of OpenSpec questions answers in one call, A shell run of a covered question meets the tool pointer first, One call returns what is linked to a change, A written row joins the shape of its checklist, The generated skills stay the CLI's own files, The wrapper answers in the CLI's own words - each restored from openspec/changes/archive/2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them/specs/openspec-workflow-access/spec.md (the only undamaged copy: the archived restatement is what cut them), and split where the body outgrew the 500-character bound into «A list call that cannot be answered is refused whole», «A refusal names what did not run in the chained line», «Rows written into one checklist sit under the group each call named», «A retired generated surface is removed entire», «An answer from the CLI's own envelope quotes the problems it names». Three bodies had ended mid-sentence ("...the run was made anyway. The answer SHALL also say that", "...in the order that file's groups are written in, and the strict check of the", "...what is wrong and, when the CLI states one, what would fix it - within the bound the") and each now ends its sentence. The provenance sentence the move's delta carried inside «One call returns what is linked to a change» is quoted in the row's note instead of the spec body. Guard: "SPEC SHAPE DEBT: 0 fragment scenarios over 0 requirements, 0 cut requirement bodies".

- [x] 3.2 «tool-surface-discovery»: its 2 fragment scenarios restated whole.
  Verify: the register names nothing in that spec and the guard stays green.
  Measured 2026-11-26: tool-surface-discovery holds no fragment scenario. «The model-side finding call stays withdrawn until a measurement prices the alternative» keeps its body (the withdrawal and the measurement that ends it) and the two sentences that had been cut into fragment scenarios - "The text MUST also state which state it measured - the call declared and taken out, the call declared while the harness answers no call to change the set, the call not declared at all, or the call kept by the measurement switch - and MUST say, from the same reading that produces its tool counts, whether the session's declared tools name the call. Those counts MUST be read after any change to the declared set, so the sentence and the numbers cannot disagree." - are the requirement «The withdrawn-call sentence names the state it measured», with a scenario naming the case. node --test units/workbench/spec-shape.test.mjs -> tests 4, pass 4, fail 0, printing "SPEC SHAPE DEBT: 0 fragment scenarios over 0 requirements, 0 cut requirement bodies": the register is empty and the guard is the strict rule.

## 4. The next archive cannot write one

- [x] 4.1 The artifact-writing skill states what a whole copy owes.
  Verify: skills/openspec-artifact-writing/SKILL.md names a MODIFIED copy's obligation to carry the requirement whole,
  forbids a scenario heading that repeats its requirement's name and a WHEN line naming no case, and says a requirement
  over the bound is split rather than cut; the guard's own test file names the same three marks.
  Measured 2026-11-26: skills/openspec-artifact-writing/SKILL.md gains «Copied means whole, not re-cut» (line 152), naming the three marks the guard refuses - a scenario heading repeating its requirement's name, a WHEN line standing in for the case with "a run reaches the case the requirement names", a body stopping where another sentence begins - and stating that a requirement over the 500-character bound is split rather than trimmed mid-sentence or spread into half-sentences. node --test 'units/workbench/*.test.mjs' -> 251 pass, 0 fail after the section landed.

## 5. The repository agrees

- [x] 5.1 The suite and the validator agree over the repaired specs.
  Verify: `node --test 'units/workbench/*.test.mjs'` answers 0 fail with the pass count quoted, the guard's register
  line prints zero debt, and `openspec_query { action: "validate", args: { store: "pi-workbench" } }` answers every
  item valid with the delta of this change included.
  Measured 2026-11-26: node --test 'units/workbench/*.test.mjs' -> tests 252, pass 251, fail 0, skipped 1. node --test units/workbench/spec-shape.test.mjs -> tests 4, pass 4, fail 0, printing "SPEC SHAPE DEBT: 0 fragment scenarios over 0 requirements, 0 cut requirement bodies" - the register in units/workbench/spec-shape.test.mjs is empty and the guard is the strict rule it was written as. openspec validate --all --strict -> 13 items, 0 failed (every change and capability spec of pi-workbench, including this change and the three repaired specs). Requirement counts after the split: agent-tool-review 59 (was 31); openspec-workflow-access and tool-surface-discovery each gained the requirements their cut bodies were split into.
  Amended 2026-11-27 at the archive: the ADDED requirement the archive synced into openspec/specs/spec-shape/spec.md «A WHEN line stands in for the case», whose WHEN line quoted the placeholder phrase the guard searches for, so after the archive synced it the
  guard printed "spec-shape: scenario \"A WHEN line stands in for the case\" names no case, its WHEN says \"a run reaches the case the requirement
  names\"" and the suite answered 1 fail over 252. The WHEN line was rewritten to name the case it means - "a scenario's WHEN line points back at
  its own requirement instead of naming a case an implementation could get wrong" - in openspec/specs/spec-shape/spec.md and in this change's
  archived delta together; the suite then answered 251 pass, 0 fail and the guard printed "SPEC SHAPE DEBT: 0 fragment scenarios over 0
  requirements, 0 cut requirement bodies".

## Workflow follow-up

- Archive the change on the reader's named word. - done 2026-11-27 on the reader's named word, archived as
  `2026-11-27-the-tool-review-spec-carries-cut-sentences` (1 ADDED synced into openspec/specs/spec-shape/spec.md).
