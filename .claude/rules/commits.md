<!-- owner: @evgenyadev · why: from a merged commit anyone must reach the requirement, the proof and who wrote it; trailers survive rebases and CI can check them (HW 1.2, trace gate) · review-by: 2027-03-02 -->

# Commits and traced changes

Every change starts from a ticket key (`TASK-7`). The branch is `<KEY>-<slug>`, the PR title starts with `<KEY>`.

Every commit ends with trailers, one per line, in the last paragraph:

- `Refs: <KEY>`: always. CI (`.github/workflows/trace-gate.yml`) fails the PR on any commit without it.
- `Assisted-by: <tool> (<model>)`: when an agent wrote or changed any part of the commit. Omit it for human-only
  commits. Never use `Co-Authored-By` for an agent.
- `Evidence: docs/evidence/<KEY>/<slice>.md`: only on the commit that adds or updates the evidence file.

Order: commit the code → run the checks on that commit → write the evidence with its full SHA
(`git rev-parse HEAD`) → commit only the evidence. Any later code commit makes the evidence stale: redo it.

Code commit:

```text
Reject fractional estimates

estimateHours must be a whole number 1..40; the API answers 422 otherwise.

Refs: TASK-7
Assisted-by: Claude Code (claude-opus-5-5)
```

Evidence commit:

```text
Evidence for whole-hour estimates at 1a2b3c4

Refs: TASK-7
Assisted-by: Claude Code (claude-opus-5-5)
Evidence: docs/evidence/TASK-7/whole-hours.md
```

Single line (git 2.32+, any shell): `git commit -m "Evidence for whole-hour estimates" --trailer "Refs: TASK-7" --trailer "Assisted-by: Claude Code (claude-opus-5-5)" --trailer "Evidence: docs/evidence/TASK-7/whole-hours.md"`

Check what git parsed: `git log -1 --format="%(trailers)"`. Check the PR before pushing, always against
`origin/main` (a local `main` ahead of the remote gives a false green):
`node docs/ai/ci/trace-gate.mjs --base origin/main --head HEAD --title "TASK-7 <summary>" --key-pattern "TASK-[0-9]+"`
