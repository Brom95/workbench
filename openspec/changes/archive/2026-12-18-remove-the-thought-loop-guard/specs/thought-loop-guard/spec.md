# Spec Delta

## REMOVED Requirements

### Requirement: A repeated thought inside one generation is detected
**Reason**: The reader's word of 2026-12-18: the guard is not effective and does not work. The contiguous-repetition watch never proved itself over the cuts it made.
**Migration**: None - the behavior stands removed. A generation that repeats a unit runs to its end with no cut, no restart and no journal line; the WORKBENCH_THOUGHT_LOOP_MIN_UNIT and _MAX_RESTARTS settings are no longer read.

### Requirement: A circling of one thought across light paraphrase is detected
**Reason**: The signature scan was weakened twice over false positives on the reader's journal and still fires on prose the reader wants kept; the guard stands removed whole.
**Migration**: None - the behavior stands removed. The WORKBENCH_THOUGHT_LOOP_SIGNATURE_* settings are no longer read.

### Requirement: A detected loop cuts the generation
**Reason**: The cut path aborts the generation behind the model's back, and the detections standing on it are the removed scans; with the scans gone the cut has nothing to stand on.
**Migration**: None - the behavior stands removed. Runs end on their own shape: no abort, no chain suspect, no stall verdict at the settle.

### Requirement: The cut generation restarts with words saying the model looped
**Reason**: The restart path - cut words, the thinking turned off, the run restarted - exists only to serve a cut, and the cuts are removed.
**Migration**: None - the behavior stands removed. The session's thinking level is never turned off by the machine, and the workbench-thought-loop-cut and workbench-thought-loop-spent messages are no longer sent.

### Requirement: The guard's restarts are bounded per user turn
**Reason**: The budget bounds cuts and restarts, and both are removed with the guard.
**Migration**: None - the behavior stands removed.

### Requirement: The stall scan stands over the phrase list the reader configures
**Reason**: The filler scan false-fired 29 times on 2026-12-10 on legitimate narration, and the configured-list shape never earned the scans' place; the guard stands removed whole.
**Migration**: None - the behavior stands removed. The WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES and _FILLER_REPEATS settings are no longer read.

### Requirement: A chain of short low-entropy sentences in one generation is detected
**Reason**: The chain scan cut legitimate short-sentence prose and its settle verdict added a second restart path; the reader's word of 2026-12-18 removes the guard whole.
**Migration**: None - the behavior stands removed. The WORKBENCH_THOUGHT_LOOP_SHORT_CHARS, _CHAIN_MIN and _CHAIN_MAX_RATIO settings are no longer read.
