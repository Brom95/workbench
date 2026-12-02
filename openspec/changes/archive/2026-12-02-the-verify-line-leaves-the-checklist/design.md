# Design

## 1. The evidence line stays, the promise goes

A row closes with what was measured: an evidence line naming a test result, a file read back after the write, or a document with its address - the standard the reader's word of 2026-12-02 put in the review checklist. The Verify line is that content written twice, once before the work as a promise and once after it as a note. Rejected: keeping Verify as a comment or as an optional field - an optional second specification is the one people skip and the one refusals still demand.

## 2. A row is its own sentence

The row reader stops joining deeper-indented lines into a criterion. A row is the labelled line; a measured note under a closed row is a note, and the reader tells them apart by the tick and by the `Measured` label rather than by indentation depth. Rejected: inventing a new label under the row to replace `Verify:` - the label would carry the same weight under another name.

## 3. Live checklists are rewritten; archives are not

The two live checklists lose their Verify lines and keep their ticks, their measured notes and their row numbers. The archive holds 412 Verify lines in 84 checklists and is not touched: closed work is history, and rewriting it would rewrite the record closed rows were measured by.

## 4. The close gate keeps its shape, loses its quotation

A tick without evidence stays refused, and the refusal names the row, what it lacks, and the call to send instead. What disappears is the quotation of a criterion the file no longer holds. Rejected: dropping the evidence requirement with the Verify line - the reader's rule is that closing a row carries its evidence.

## 5. Guards move with the behaviour, and no guard watches an absence

The guard files that assert Verify-line behaviour are rewritten to assert what the tools do now: a row written from a call naming files, a close refused for want of evidence naming the row, an answer that lists rows and their state. No new test asserts that the word `Verify` is gone - the reader's rule of 2026-12-02 is that a test carries a presence, and the removal is closed by read-backs and by the suite answering 0 fail.

## 6. One change, one pass

The code, the four skills, the two live checklists and the guards move in this change, so the store is never in a state where the tools demand what the texts forbid. Rejected: a code change now and the texts later - a run would be handed a tool contract and skill prose that disagree.
