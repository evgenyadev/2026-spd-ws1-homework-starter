# Spec — TASK-7 Estimates in whole hours

- Ticket: [docs/tickets/TASK-7.md](../tickets/TASK-7.md)
- Status: **approved**. Implementation may start.
- Approval: Approved by @evgenyadev on 2026-11-30.

## Behaviour

`createTask` in `lib/tasks.ts` decides; the route only maps the result.

| `estimateHours` in the input | Result | Stored |
|---|---|---|
| absent | task created | `null` |
| `null` | task created (same as absent) | `null` |
| a `number` that is an integer, `1 <= n <= 40` | task created | `n` |
| anything else: `0`, `41`, `-1`, `1.5`, `NaN`, `Infinity`, `"3"`, `"abc"`, `true`, `[]`, `{}` | `RuleViolation("estimateHours must be a whole number 1..40")` | nothing |

- **Check:** `typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 40`. `Number.isInteger` already rejects
  `NaN` and `Infinity`. No coercion: `"3"` is a string, so it is rejected, not converted.
- **API:** `POST /api/tasks` answers **422** `{"error":"estimateHours must be a whole number 1..40"}` for a rejected
  estimate and **201** with the task for an accepted one. The route code does not change: it already maps
  `RuleViolation` to 422. Nothing reaches the database, so `"abc"` no longer becomes a 500.
- **Rule order:** the title rule is checked first. A request with a bad title *and* a bad estimate gets the title
  message (unchanged behaviour). A missing or non-string title is still 400 from the route.

## Decisions the ticket leaves open

1. **`null` = absent** → 201 with `estimateHours: null`. JSON clients send `null` for "no value"; rejecting it would
   be a new rule nobody asked for. (Today `null` gives 422 "must be 1..40" by accident of the `<` comparison.)
2. **`2.0` and `1e1` are accepted** as 2 and 10. After `JSON.parse` they are the same numbers as `2` and `10`; the
   API cannot tell them apart, and they are whole.
3. **The message changes** from `estimateHours must be 1..40` to the ticket's text. A client matching the old text
   breaks; the ticket asks for the new text, so this is intended. The status code (422) stays the same.
4. **Input type:** `estimateHours?: number` becomes `estimateHours?: unknown` in `createTask`'s input. The route
   passes the parsed JSON body straight through, so `number` was never true at runtime; with `unknown` the type
   says what the function actually has to handle, and the tests need no `as number` casts.
5. **App rule stricter than the DB check.** The column's `check (estimate_hours between 1 and 40)` still allows
   `1.5`. The ticket forbids a migration, so the DB keeps it; the app is now the stricter guard. `AGENTS.md` asks
   that every DB check has the same rule in `lib/tasks.ts`: it still does (`1..40`), plus the whole-number rule.
6. **Route test setup:** `vitest.config.ts` gets a `resolve.alias` for `@/` (what `tsconfig.json` already declares)
   so a test can import `app/api/tasks/route.ts`. The test sets `DB_FILE=:memory:` before importing the route. No
   new dependency.

## Test list

Unit tests in `lib/tasks.test.ts` (AC 1, AC 3, AC 4). Each rejection asserts the exact message **and** that
`listTasks` is still empty.

| # | Test | Input | Expected | AC |
|---|---|---|---|---|
| U1 | accepts the lower bound | `1` | created, `estimateHours: 1` | 1 |
| U2 | accepts the upper bound | `40` | created, `estimateHours: 40` | 1 |
| U3 | rejects below the range | `0` | RuleViolation, message, nothing stored | 1, 4 |
| U4 | rejects above the range | `41` | same | 1, 4 |
| U5 | rejects a fraction | `1.5` | same | 1, 4 |
| U6 | rejects a numeric string | `"3"` | same | 1, 4 |
| U7 | rejects a non-numeric string | `"abc"` | same | 1, 4 |
| U8 | rejects a negative | `-1` | same | beyond |
| U9 | rejects NaN | `NaN` | same | beyond |
| U10 | rejects Infinity | `Infinity` | same | beyond |
| U11 | rejects a boolean | `true` | same | beyond |
| U12 | rejects an array | `[]` | same | beyond |
| U13 | rejects an object | `{}` | same | beyond |
| U14 | creates without an estimate | absent | created, `estimateHours: null` | 3 |
| U15 | treats null as absent | `null` | created, `estimateHours: null` | 3, decision 1 |

Route tests in `app/api/tasks/route.test.ts` (AC 2), calling `POST` with a real `Request`:

| # | Test | Body | Expected |
|---|---|---|---|
| R1 | 201 for an accepted estimate | `{"title":"x","estimateHours":8}` | 201, body has `estimateHours: 8` |
| R2 | 422 for a fraction | `{"title":"x","estimateHours":1.5}` | 422, `{"error":"estimateHours must be a whole number 1..40"}` |
| R3 | 422, not 500, for a non-numeric string | `{"title":"x","estimateHours":"abc"}` | 422, same body |
| R4 | 201 without an estimate | `{"title":"x"}` | 201, `estimateHours: null` |
| R5 | `2.0` in raw JSON is whole | `{"title":"x","estimateHours":2.0}` (raw text) | 201, `estimateHours: 2` |

Tests are written first and must fail on the current code (except U1, U2, U14, R1, R4, which pin behaviour that
already works). The evidence records the failing run and the passing run.

## Non-goals

- No database migration; the column check stays as it is (ticket, out of scope).
- No UI change. No change to titles or status transitions.
- Existing rows with a fractional estimate are not cleaned up or converted; reading them still works.
- The other input bugs in `docs/ai/handoffs/2026-11-20-api-input-validation.md` stay out: `assignee: 42` stored as
  text, `PATCH /api/tasks/abc` (422 instead of 400), `PATCH /api/tasks/999` (422 instead of 404).

## Done when

- U1–U15 and R1–R5 pass; `npm test` and `npm run typecheck` are green.
- Evidence `docs/evidence/TASK-7/whole-hours.md` names the code revision and shows: the tests failing before the
  change, passing after, typecheck, `curl -i` against a running server for 201 / 422 / no estimate, and the local
  trace gate.

## Note, 2026-12-03

The test list above says R5 fails on the current code. It did not: on `e7d1cb1` (the failing tests, old
`lib/tasks.ts`) R5 passed. `JSON.parse` turns raw `2.0` into the number `2`, and the old code accepted any
number in 1..40. R5 stays as a regression test; read the exception list above as "U1, U2, U14, R1, R4, R5".
Delivered behaviour is unchanged. Evidence: `docs/evidence/TASK-7/spec-r5-note.md`.
