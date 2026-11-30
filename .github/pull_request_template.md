<!-- owner: @evgenyadev · why: a reviewer or a later engineer must reach the requirement, the proof and the person who judged the change from the PR alone · review-by: 2027-03-02 -->
<!-- Title: "<KEY> <imperative summary>", e.g. "TASK-7 Whole-hour estimates". Branch: "<KEY>-<slug>". Rules: .claude/rules/commits.md
     Links: absolute only. A bare path (docs/tickets/TASK-7.md) does not open from a PR page.
     Before merge link to the branch head SHA; after merge, re-point them to the merge commit: https://github.com/<owner>/<repo>/blob/<merge-sha>/<path> -->

## Requirement

- Ticket: <!-- https://github.com/<owner>/<repo>/blob/<sha>/docs/tickets/<KEY>.md -->
- Spec: <!-- https://github.com/<owner>/<repo>/blob/<sha>/docs/specs/<KEY>.md: acceptance criteria, test list, non-goals -->
- Spec approved by: <!-- @handle, where (commit SHA or PR comment), before the implementation commits -->

## Scope

<!-- What changes, in 1–3 lines. One purpose per PR. -->

Not in this PR: <!-- what was deliberately left out, with the reason -->

## Verified, and how

- Revision: <!-- full SHA the checks ran on; only evidence files change after it -->
- Evidence: <!-- absolute link to docs/evidence/<KEY>/<slice>.md: commands, raw outputs, exit codes -->
- Commands: <!-- e.g. npm test · npm run typecheck · node docs/ai/ci/trace-gate.mjs --base origin/main ... -->
- Tests that prove the acceptance criteria: <!-- file and test names, or "see the test list in the spec" -->
- Trace gate: red <!-- run link, and why it was red --> · green <!-- run link on the final head -->

## Known gaps

<!-- What was not verified, and why. "None" only if you mean it. -->

## Rollback

<!-- How to undo: revert the merge commit (git revert -m 1 <merge-sha>)? Data or config to restore? -->

## Agent involvement

<!-- Required. "None", or: tool and model, what it did (spec draft, code, tests, evidence, review).
     Must match the Assisted-by: trailers on the commits. -->

## Accountable

- Author: <!-- @handle: answers for this change after merge -->
- Reviewer: <!-- @handle of the human who judged it, with a GitHub review on this PR (a handle here is not a review) -->
