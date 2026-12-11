# Design

## Context

See proposal.md - Why. The machine's skills stand under `skills/` and ship through the installer: `collect_shipped` ships every file under `skills/`, and `named_rule_lines` ensures the catalog lines of `rules/skill-and-tool-rules.md` in the live `~/.pi/agent/MACHINE_RULES.md`, appending only the missing ones. The guards read the checkout, not the installed copy: `skill-bodies-name-their-calls.test.mjs` pairs every skill the machine holds with a row of `units/workbench/skill-call-pairs.js` and reads each paired body against its row; `entry-skill-body-bound.test.mjs` guards the entry bodies under `ENTRY_SKILL_BODY_BOUND` (8000); `skill-hides-itself-from-the-models-choice.test.mjs` requires `disable-model-invocation: true` in every shipped skill's frontmatter; `route-lines-name-the-duty.test.mjs` requires every catalog route line naming a skill file to open with the act the run owes. `web_search` and `web_fetch` are the harness's own calls and already stand in the finding catalog (`units/workbench/index.ts`, the row "reading the web for a fact this checkout does not hold"), so a session of this machine writes them.

## Goals / Non-Goals

**Goals:**
- The investigation carries a fixed order the machine holds: one entry skill, one route line, one table row, one capability spec.
- The skill passes the guards as shipped: under the body bound, hiding from the model's choice, naming the calls its procedure reaches for, with a route line that opens with the act.
- The route reaches the skill from the machine rules text, and the installer ships it to the installed package.

**Non-Goals:**
- No tool is registered: `web_search` and `web_fetch` are the harness's own calls; the finding catalog already carries them.
- The reader's own rules text is not written by this change; his rule of the search stance is his, and the machine skill carries the procedure beside it.
- No change to the openspec machinery, the background machinery, or the pibot-side code.

## Decisions

**D1: The skill is the machine's own writing carrying the methodology found, not a foreign skill copied.** Why: the strongest candidate found (`lgwanai/deep-research-skill`) carries no license and its body - 8447 characters over the 8000 bound, naming `WebSearch`/`WebFetch` and `python3` scripts of its own - fails the machine's guards; a foreign skill cannot ship in the MIT package and work on this machine's calls. The methodology it carries (staged investigation, evidence ledger, triangulation, counter-evidence before confidence, hard stops) is carried as this machine's own MIT writing, author brom. Rejected: copying the foreign tree (no license, over the bound, foreign calls); writing the procedure with no finding (the reader asked for a found skill, and the finding is the justification for the order).

**D2: The integration is dense as openspec.** The skill stands through the same parts openspec stands through: a capability spec, an entry skill, one route line in the machine rules text, one row of the skill-call table, membership of the guarded entry list, and the installer shipping it. Why: the reader's word asks for density as openspec; those are exactly the parts that make openspec reachable, guarded and shipped. Rejected: a skill file with no route line (the run would not be sent to it); a route line with no capability spec (the behavior would stand unguarded).

**D3: The table pairs the skill with `web_search`, `web_fetch`, `read`, `grep`, `bash`, `python`.** Why: the procedure reaches for them - discovery and whole-source reading with the harness's web calls, local material located with `grep`, read with `read`, and measured with `bash` or `python`; all six are names a session of this machine writes (`BASE_CALL_NAMES` carries `read`, `grep`, `bash`, `python`, and the finding catalog carries `web_search`, `web_fetch`). Rejected: pairing `bg_start`/`bg_status`/`bg_take` (a long investigation routes to the `long-steps-go-to-the-background` entry skill, which carries that procedure; the body names the route, not the calls, so the table names no call this procedure does not itself reach for).

**D4: The capability is `research-procedure`, distinct from `session-skill-selection`.** Why: `session-skill-selection` carries how skills are routed and guarded generally; `research-procedure` states what the investigation itself carries - the order, the evidence invariants, the stops. The routing of this one skill is already a requirement `session-skill-selection` guards, so no requirement of it changes. Rejected: amending `session-skill-selection` (its requirements hold for every skill and state no research behavior).

**D5: Attribution stands in this design, not in the skill body.** Why: the body is the machine's own writing under MIT; the methodology it carries is a procedure, not a copyrightable expression, and the sources studied are named here as the finding record. The skill carries `license: MIT` and `author: brom` like the other shipped skills.

## Risks / Trade-offs

- [The route line's situation could overlap the reader's own search-stance rule] -> the reader's text names no skill file, and the duplicate-situation reading compares route lines across the two texts; the machine line names one situation (evidence the run does not hold) the reader's rule does not name as a route.
- [The description could steal a finding-answer query meant for another skill] -> the description carries investigation vocabulary (evidence, hypotheses, sources, analysis) and none of the time or background vocabulary; the `finding-answer-names-a-skill` test's long-steps queries are checked green by the gate.
- [The skill could be opened for work the openspec explore stage already carries] -> the body states one situation (evidence the run does not hold) and claims no OpenSpec stage; openspec-explore carries that stage and the route lines stay disjoint.
