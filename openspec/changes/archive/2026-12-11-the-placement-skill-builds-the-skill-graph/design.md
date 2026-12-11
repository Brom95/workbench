# Design

## Context

See proposal.md - Why. The machine's skills stand as a graph: a skill is reached by its route line and by any entry skill whose body routes to it; a skill may stand under more than one parent; the graph may carry a cycle carried by compaction. place-the-instruction placed a sentence but did not build or grow the graph. session-skill-selection already states that a skill named only inside an entry skill stays openable by the path that entry skill gives.

## Goals / Non-Goals

**Goals:**
- The placement skill builds and grows the graph, so the reader does not track the shape by hand.
- The graph's shape is stated: depth, cycles carried by compaction, membership by more than one parent.
- The growth moments are stated: a rule gains a companion and moves under a meta-skill; several meta-skills form a meta-category; a skill is placed by the nature of its situation.
- A live example stands: research-and-analysis reached by two paths.

**Non-Goals:**
- No new top-level skill or route line; build-the-skill-graph is a child of place-the-instruction.
- No capability's requirements change; the change applies an existing session-skill-selection requirement.
- No tool is registered; the live text is unchanged.

## Decisions

**D1: The graph-building lives in a child skill, not in place-the-instruction's body.** Why: place-the-instruction's body stands at 6801 characters under the 8000 bound, and the graph-building procedure is too large to fit in the room left. A child skill stands outside the bound (it is read once when a run opens it) and carries the procedure; place-the-instruction names it by the path a run opens. Rejected: folding the procedure into place-the-instruction (the body would pass the bound).

**D2: The graph is a graph, not a strict tree.** Why: the reader's word of 2026-12-12 - the tree grows deep and can carry cyclic dependencies, and research-and-analysis can stand both on its own and as part of code research. A skill may stand under more than one parent and the graph may carry a cycle; the routes are a lookup of situation to skill, not a recursion, so a cycle is carried by compaction (a skill washed out of context is read again). Rejected: a strict tree (it cannot hold a skill reached by two paths or a cycle).

**D3: The live example is research-and-analysis under working-with-code.** Why: the reader named it - research-and-analysis can stand both on its own and as part of code research. It keeps its own route line (the research situation) and gains a routing row in working-with-code's body (the research a code question needs). One skill reached by two paths is the normal shape of the graph. Rejected: a different example (the reader named this one).

**D4: No spec delta.** Why: session-skill-selection already states that a skill named only inside an entry skill stays openable by the path that entry skill gives, and that one situation carries one entry skill; this change applies that requirement to the graph and no requirement changes. Rejected: amending session-skill-selection (its requirements already hold for this shape).

## Risks / Trade-offs

- [The child skill is not bounded, so it could grow past reason] -> the three-parts guard and the skill-call-pairs guard hold its shape; a body that passes reason is carved by the same child split the bound calls for.
- [A cycle could trap a run] -> the routes are a lookup, not a recursion; a run opens the skill for the situation it is in, and compaction carries a re-entry, so a cycle does not loop in one turn.
