# Evidence — TASK-7 whole-hours

- Revision: `16e19511610a1d7a65a71e9e643e85b2dc8a8d93` ("Reject estimates that are not whole hours 1..40"), clean tree
- Red-side revision: `e7d1cb1eb0698849d79aadba892aa571b0b8c761` ("Add failing tests for whole-hour estimates"), the tests before the fix
- Ran: 2026-11-30T13:31:33Z – 2026-11-30T13:31:42Z, macOS 27.2.1, Node v23.9.0, npm 10.9.2 (CI runs Node 24)
- Who ran it: Claude Code (claude-opus-5-5), driven by @evgenyadev. Raw outputs below; each block starts with the exact command and ends with its exit code.
- Spec: [docs/specs/TASK-7.md](../../specs/TASK-7.md) (test list U1–U15, R1–R5)

## 1. Revision and environment

```text
$ git rev-parse HEAD && git status --porcelain
16e19511610a1d7a65a71e9e643e85b2dc8a8d93
exit code: 0
```

```text
$ node --version && npm --version && sw_vers -productVersion
v23.9.0
10.9.2
27.2.1
exit code: 0
```

## 2. Before the fix: the new tests fail (red side, `e7d1cb1`)

Run in a separate worktree of `e7d1cb1` (`git worktree add --detach /tmp/task7-red e7d1cb1`, `node_modules` symlinked).
14 fail, 10 pass. U1, U2, U14, R1, R4 and R5 pin behaviour that already worked; the spec lists R5 as failing
before the fix, but `2` was already accepted, so R5 passes here (noted in the PR's Known gaps). R3 shows the
500 from the ticket: `CHECK constraint failed`.

```text
$ cd /tmp/task7-red && git rev-parse HEAD && npx vitest run --reporter=verbose 2>&1 | grep -E '✓|×|Test Files|Tests |CHECK constraint'
e7d1cb1eb0698849d79aadba892aa571b0b8c761
 ✓ lib/tasks.test.ts > tasks > creates a task in todo 3ms
 ✓ lib/tasks.test.ts > tasks > rejects an empty title 1ms
 ✓ lib/tasks.test.ts > tasks > follows todo → doing → done and keeps done final 0ms
 ✓ lib/tasks.test.ts > tasks > does not skip doing 1ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U1: accepts the lower bound 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U2: accepts the upper bound 0ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U3: rejects below the range 4ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U4: rejects above the range 1ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U5: rejects a fraction 2ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U6: rejects a numeric string 1ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U7: rejects a non-numeric string 1ms
   → expected Error: CHECK constraint failed: estimate_… { …(3) } to be an instance of RuleViolation
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U8: rejects a negative 1ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U9: rejects NaN 0ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U10: rejects Infinity 0ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U11: rejects a boolean 1ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U12: rejects an array 1ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U13: rejects an object 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U14: creates without an estimate 0ms
 × lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U15: treats null as absent 0ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R1: 201 for an accepted estimate 15ms
 × app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R2: 422 for a fraction 4ms
 × app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R3: 422, not 500, for a non-numeric string 1ms
   → CHECK constraint failed: estimate_hours between 1 and 40
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R4: 201 without an estimate 1ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R5: 2.0 in raw JSON is a whole number 1ms
⎯⎯⎯⎯⎯⎯ Failed Tests 14 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected Error: CHECK constraint failed: estimate_… { …(3) } to be an instance of RuleViolation
Error: CHECK constraint failed: estimate_hours between 1 and 40
 Test Files  2 failed (2)
      Tests  14 failed | 10 passed (24)
exit code: 1
```

Typecheck fails at the red side too: the tests pass non-numbers, which `estimateHours?: number` rejected.

```text
$ cd /tmp/task7-red && npx tsc --noEmit
lib/tasks.test.ts(61,36): error TS2322: Type 'string | number | boolean | never[] | {}' is not assignable to type 'number | undefined'.
  Type 'string' is not assignable to type 'number'.
lib/tasks.test.ts(75,41): error TS2322: Type 'null' is not assignable to type 'number | undefined'.
exit code: 2
```

## 3. After the fix (`16e1951`): tests, typecheck, harness checks

```text
$ npm test -- --reporter=verbose

> ws1-homework-starter@0.1.0 test
> vitest run --reporter=verbose


 RUN  v5.1.0 /Users/yevhen/IdeaProjects/2026-spd-ws1-homework-starter

(node:22379) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
(node:22378) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
 ✓ lib/tasks.test.ts > tasks > creates a task in todo 3ms
 ✓ lib/tasks.test.ts > tasks > rejects an empty title 1ms
 ✓ lib/tasks.test.ts > tasks > follows todo → doing → done and keeps done final 0ms
 ✓ lib/tasks.test.ts > tasks > does not skip doing 1ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U1: accepts the lower bound 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U2: accepts the upper bound 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U3: rejects below the range 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U4: rejects above the range 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U5: rejects a fraction 1ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U6: rejects a numeric string 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U7: rejects a non-numeric string 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U8: rejects a negative 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U9: rejects NaN 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U10: rejects Infinity 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U11: rejects a boolean 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U12: rejects an array 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U13: rejects an object 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U14: creates without an estimate 0ms
 ✓ lib/tasks.test.ts > estimateHours is a whole number 1..40 (TASK-7) > U15: treats null as absent 0ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R1: 201 for an accepted estimate 15ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R2: 422 for a fraction 1ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R3: 422, not 500, for a non-numeric string 0ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R4: 201 without an estimate 1ms
 ✓ app/api/tasks/route.test.ts > POST /api/tasks — estimateHours (TASK-7, AC 2) > R5: 2.0 in raw JSON is a whole number 1ms

 Test Files  2 passed (2)
      Tests  24 passed (24)
   Start at  15:31:33
   Duration  112ms (tests 55%, import 24%, transform 13%, worker 8%)

exit code: 0
```

```text
$ npm run typecheck

> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit

exit code: 0
```

```text
$ npm run hook:test 2>&1 | tail -9
✔ fails open on a malformed payload (90.380208ms)
ℹ tests 45
ℹ suites 0
ℹ pass 45
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1785.207584
exit code: 0
```

```text
$ npm run harness:check

> ws1-homework-starter@0.1.0 harness:check
> node scripts/check-review-by.mjs

62 harness files checked: 0 failing, 0 due soon
exit code: 0
```

## 4. Do the tests pin the message? Mutation check

Changed the message in `lib/tasks.ts` with
`sed -i '' 's/must be a whole number 1\.\.40/must be whole 1..40/' lib/tasks.ts`, ran the tests, then restored the file
with `git checkout lib/tasks.ts`. 13 tests fail (U3–U13, R2, R3): every rejection test checks the exact text.

```text
$ git diff --stat && npx vitest run 2>&1 | grep -E 'Test Files|Tests '
 lib/tasks.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
⎯⎯⎯⎯⎯⎯ Failed Tests 13 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  2 failed (2)
      Tests  13 failed | 11 passed (24)
exit code: 1
```

```text
$ git status --porcelain && echo clean
clean
exit code: 0
```

## 5. API against a production build (AC 2, AC 3)

`npx next build`, then `npx next start --port 3100` with `DB_FILE` pointing to a fresh temp file
(`/var/folders/jy/zyz_9pp971jfnft7nr44vry40000gn/T/tmp.uW93nQdgR5/tasks.db`), so `data/tasks.db` was not touched. Requests sent at 2026-11-30T13:31:41Z.
`next start` instead of `next dev`: it serves the built code of this revision.

```text
$ npx next build 2>&1 | tail -15
(node:24070) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✓ Generating static pages using 6 workers (3/3) in 254ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ○ /_not-found
├ ƒ /api/tasks
└ ƒ /api/tasks/[id]


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":1}'
{"id":1,"title":"a","status":"todo","assignee":null,"estimateHours":1,"createdAt":"2026-11-30T13:31:42.013Z"}
HTTP 201
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":40}'
{"id":2,"title":"a","status":"todo","assignee":null,"estimateHours":40,"createdAt":"2026-11-30T13:31:42.029Z"}
HTTP 201
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":0}'
{"error":"estimateHours must be a whole number 1..40"}
HTTP 422
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":41}'
{"error":"estimateHours must be a whole number 1..40"}
HTTP 422
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":1.5}'
{"error":"estimateHours must be a whole number 1..40"}
HTTP 422
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":"3"}'
{"error":"estimateHours must be a whole number 1..40"}
HTTP 422
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":"abc"}'
{"error":"estimateHours must be a whole number 1..40"}
HTTP 422
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a"}'
{"id":3,"title":"a","status":"todo","assignee":null,"estimateHours":null,"createdAt":"2026-11-30T13:31:42.112Z"}
HTTP 201
exit code: 0
```

```text
$ curl -s -w "\nHTTP %{http_code}\n" -X POST localhost:3100/api/tasks -H "content-type: application/json" -d '{"title":"a","estimateHours":null}'
{"id":4,"title":"a","status":"todo","assignee":null,"estimateHours":null,"createdAt":"2026-11-30T13:31:42.126Z"}
HTTP 201
exit code: 0
```

```text
$ curl -s -w '\nHTTP %{http_code}\n' localhost:3100/api/tasks
[{"id":1,"title":"a","status":"todo","assignee":null,"estimateHours":1,"createdAt":"2026-11-30T13:31:42.013Z"},{"id":2,"title":"a","status":"todo","assignee":null,"estimateHours":40,"createdAt":"2026-11-30T13:31:42.029Z"},{"id":3,"title":"a","status":"todo","assignee":null,"estimateHours":null,"createdAt":"2026-11-30T13:31:42.112Z"},{"id":4,"title":"a","status":"todo","assignee":null,"estimateHours":null,"createdAt":"2026-11-30T13:31:42.126Z"}]
HTTP 200
exit code: 0
```

Accepted: `1`, `40`, absent, `null` → 201. Rejected: `0`, `41`, `1.5`, `"3"`, `"abc"` → 422 with the ticket's message,
and the list shows that none of them was stored.

## 6. Trace gate, locally, before this evidence commit

Red as expected: the only error is the missing `Evidence:` trailer, which this file's commit adds.

```text
$ node docs/ai/ci/trace-gate.mjs --base origin/main --head HEAD --title 'TASK-7 Whole-hour estimates' --branch TASK-7-whole-hour-estimates --key-pattern 'TASK-[0-9]+'
key TASK-7 (from the PR title)
7 commit(s), 6 with Assisted-by
::error::no commit carries an Evidence: trailer (e.g. Evidence: docs/evidence/<KEY>/<slice>.md)
trace gate: FAIL (1 error(s))
exit code: 1
```

## Not verified

- `npm run dev`: the API was checked on `next start` (same route code, production build).
- Node 24 locally: checks ran on Node 23.9; CI runs the same tests and typecheck on Node 24 for every push.
- A direct DB write can still store `1.5`; the DB check is unchanged by design (spec, decision 5).
