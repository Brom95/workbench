# Proposal: a half-applied edit keeps repeating

## Why

The standing reading of this machine's session records found a half-applied edit 7 times over 1 record and 322
script calls (window 2026-12-08, the release run). It is named here because the reading found it, not because a
run hit it once and complained.

The reading that counted it: units/self-review/review.mjs over the machine's session records. Records it appeared
in: the 2026-12-08 release run's record (2026-12-08T13-57-53 session). The breaking answers the record holds:
"PARTIAL APPLY - 1 edit applied, the rest refused" and "must match a unique, non-overlapping region".

## What Changes

- The mistake is written down as behaviour to remove: an edit whose region is not unique, or whose edits overlap,
  is refused before any part of it lands, so no run has to repair a half-applied edit by hand.
- The fix is proposed for the store whose code the mistake lives in (the edit door of this machine's harness);
  this proposal carries no task rows, because a row is the reader's named word.

Suggested change name: a-half-applied-edit.

## Impact

- Named when the proposal is worked: the paths the failures point at, and the guard that would keep the mistake
  from coming back. The number it moves: the half-applied family's count per thousand script calls, re-measured
  by review.mjs over the window after the fix lands (--split names the day).
