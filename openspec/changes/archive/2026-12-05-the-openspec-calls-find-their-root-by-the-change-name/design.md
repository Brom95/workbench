# Design

The refusal above several roots guards a measured defect: on 2026-11-26 a store argument passed the argument check, was dropped, and the answer came from another repository. The fix does not weaken that guard - it answers a different question. A call that names a change is not ambiguous when the filesystem already holds exactly one root with that change: the name picks the repository, and the reading only confirms what the caller said.

## Option A - the resolution inside rootNamed (chosen)

rootNamed is the one door every openspec call reaches for its root. It gains one reading: when no store, root or project is named and the working directory holds no root of its own, the children of the directory are read (the same one-level bound subProjectRoots keeps), and the call's own change name - read where argsOfCall already merges it - is looked for under each child's openspec/changes/. Exactly one child holds it: the call works in that root and its answer names the path it resolved to. None or several hold it: the refusal stands as it stands today, because the caller then owes the root the way the refusal already asks. The reading costs one existsDir per child of a directory that holds no root of its own - a handful of stats on a directory of a handful of repositories.

## Option B - resolve in each tool's own handler (rejected)

Nine handlers call rootNamed; nine copies of the lookup is nine places for the guard to drift. The door is where the machine states shapes.

## Option C - always pick the root that holds any change, even several (rejected)

Two roots can hold the same change name (the session of 2026-12-05 itself could not tell pi-workbench's from pibot's without naming one). A pick between two is the 2026-11-26 defect again; the refusal with both named is the honest answer there.

## What stays out

The walk is not deepened beyond the one level subProjectRoots keeps (the-roots-above-a-session-are-named-within-a-bound). The greeting and the stores question keep their own namings; only the working call resolves.
