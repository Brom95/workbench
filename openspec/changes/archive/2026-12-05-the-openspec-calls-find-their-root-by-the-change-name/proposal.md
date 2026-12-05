# Why

On 2026-12-05 a session of this machine stood in a directory holding two OpenSpec roots and paid a refused call for every openspec_close and openspec_change until it passed the root by hand three times, because the refusal names the roots and asks for one even when the call names a change and exactly one of the roots holds it. The change name is a fact about which repository the work is in: a refusal that ignores it makes the caller carry a name the machine can already read off the filesystem. The guard itself stands - picking a root above several without a name was a measured defect of 2026-11-26 (index.ts, rootsAboveAnswer) - and the fix keeps it: the resolution runs only when the call names a change and exactly one child root holds it.

# What Changes

- The root resolution (rootNamed, units/workbench/index.ts) reads the change a call names: when the working directory holds no root of its own and no store, root or project is named, and a child root holds the named change, the call works in that root.
- The refusal above several roots stands for every other call, and stays for a change no root holds or two roots both hold.

# Impact

- Affected code: units/workbench/index.ts (rootNamed and the reading beside it).
- Affected specs: openspec-subproject-roots (the naming requirement gains the resolution).
- Every openspec tool reaches the resolution through the one door; no tool declaration changes.
