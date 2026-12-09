# Proposal: an edit without a read keeps repeating

## Why

The standing reading of this machine's session records found an edit without a read 4 times over 1 record and 322
script calls (window 2026-12-08, the release run). It is named here because the reading found it, not because a
run hit it once and complained.

The reading that counted it: units/self-review/review.mjs over the machine's session records. Records it appeared
in: the 2026-12-08 release run's record (2026-12-08T13-57-53 session). The breaking answer the record holds:
"RETRYABLE - Edit without read".

## What Changes

- The mistake is written down as behaviour to remove: an edit that names a file the run has not read in the window
  is refused before it lands, so the read-first rule holds by mechanism and not by memory.
- The fix is proposed for the store whose code the mistake lives in (the edit door of this machine's harness);
  this proposal carries no task rows, because a row is the reader's named word.

Suggested change name: an-edit-without-a-read.

## Impact

- Named when the proposal is worked: the paths the failures point at, and the guard that would keep the mistake
  from coming back. The number it moves: the edit-without-a-read family's count per thousand script calls,
  re-measured by review.mjs over the window after the fix lands (--split names the day).
