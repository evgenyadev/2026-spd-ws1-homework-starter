# Evidence: TASK-7 spec note on R5

Revision: c6bed33c43e2df58e1ebf6fb8c0d3484aeccad02 (adds the dated note to `docs/specs/TASK-7.md`; no code change)
Date: 2026-12-03 · Run by: @evgenyadev with Claude Code (claude-opus-5-5)

## Why

Grader feedback, koldovsky/2026-spd-ws1-homework-starter#35, point 2: the approved spec says R5 fails before the
fix, but it passed. The spec now carries a dated note; the approved text is unchanged.

## R5 on the old code

Worktree at `e7d1cb1` (failing tests committed, `lib/tasks.ts` not yet changed):

```
$ npx vitest run app/api/tasks/route.test.ts --reporter=verbose
 ✓ R1: 201 for an accepted estimate
 × R2: 422 for a fraction
 × R3: 422, not 500, for a non-numeric string
 ✓ R4: 201 without an estimate
 ✓ R5: 2.0 in raw JSON is a whole number
      Tests  2 failed | 3 passed (5)
```

Old `lib/tasks.ts` at `e7d1cb1`, line 20: the only check is `estimateHours < 1 || estimateHours > 40`, and
`JSON.parse('{"estimateHours":2.0}')` gives the number `2`, so R5 passed. Matches what
`docs/evidence/TASK-7/whole-hours.md` already recorded.

## Checks at the revision

```
$ npm test            → Tests  24 passed (24)
$ npm run typecheck   → exit 0
$ npm run harness:check → 62 harness files checked: 0 failing, 0 due soon
```

`git diff --stat origin/main c6bed33` shows only `docs/specs/TASK-7.md`.

## Not verified

Nothing beyond the above; the note changes no behaviour.
