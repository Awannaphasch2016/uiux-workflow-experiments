---
name: srs-refine-loop
description: Iteratively grade and revise a web-app SRS with three independent web-app-srs-grader subagents per round, for at most 5 rounds or until every metric's median score is at least 8, then select the highest-scoring version and report the score progression. Use when asked to improve, refine, or iterate an SRS until it passes the grading rubric.
---

# SRS refine loop

Grade an SRS, revise it, and grade it again until it passes or the round cap is reached. Then keep the best version and report how the scores moved.

The grading rubric is owned by the `web-app-srs-grader` subagent (`.claude/agents/web-app-srs-grader.md`). This skill never changes how a single grade is scored.

## Inputs

- **SRS:** the document to improve (Markdown, PDF or another readable format). If the caller does not name it, locate it in the repository. If there is not exactly one candidate, ask.
- **Approved sources:** any brief, scope or decision records the caller provides. Pass them to every grader. If none exist, say so to the graders.
- **Max rounds:** 5 unless the caller sets another number.

## Definitions

- **Round:** one grading of one version by three graders. Round 1 grades the SRS as given. Round k (k ≥ 2) grades the version produced by revision k − 1.
- **Revision:** one edit pass between two rounds. A run of N rounds has at most N − 1 revisions.
- **Metric score for a round:** the median of the three graders' scores for that metric.
- **Round total:** the sum of the ten metric scores for that round (maximum 100).

## Procedure

### 1. Set up
1. Create a snapshot folder **outside version control**, for example `<scratchpad>/srs-loop/`. If the repository is public, or the SRS holds client data, do not commit the SRS or its snapshots; keep the working copy in a git-ignored path and tell the user.
2. If the SRS is not Markdown, keep the original file as the Round 1 snapshot. Revision 1 produces the first Markdown version.
3. Save the input as `round-1.<ext>`.

### 2. Grade a round
1. Launch three `web-app-srs-grader` subagents **in parallel, in one message**, with the same prompt. They must not see each other's output or earlier rounds' results.
2. The prompt gives:
   - the SRS path, and the approved sources with how to read them (for example, a PDF's page range);
   - what the sources are and how far they are approved (for example, "unsigned meeting summary; no other approved records; decisions in the register are writer-proposed defaults");
   - the required output: Verdict, ten-row Scorecard and Required revisions for every score below 8;
   - three extra asks: for every metric scored 8 or 9, list what is needed to reach the next score; verify every worked example and fixture arithmetically; check that every acceptance test agrees with its requirement and can run in the order written.
3. When all three report, record each grader's ten scores and the per-metric medians in a scores file in the snapshot folder. Compute the round total.

### 3. Check termination
Stop when **either** condition holds, whichever comes first:
- every metric's median for this round is **≥ 8**; or
- this round's number equals **max rounds**.

Otherwise, revise (step 4) and grade the next round (step 2).

### 4. Revise
1. **Merge the findings** of the three graders. Remove duplicates. Order the work as follows:
   1. metrics whose median is below 8;
   2. findings raised by two or more graders;
   3. the "to reach the next score" items for the lowest metrics.
2. **Fix what the writer can fix:** contradictions, missing rules, acceptance tests that cannot run as written, wrong expected values, incomplete fixtures, missing traceability.
3. **Never decide for the product owner.** When a finding needs a product choice, add it to the decision register with a sensible default marked **Proposed**, and build the requirement and its acceptance tests on that default. Never write that the owner approved anything they have not approved.
4. **Recompute every number you add or change:** money, dates, counts, check digits. Cross-check against the requirement the number illustrates.
5. **Edit mechanically and safely.** For many edits, use a script in the scratchpad where each replacement asserts that its old text occurs exactly once. For a table row, anchor the match at the start of a line (`\n| ID |`), because the same ID often appears as a cell in other tables.
6. Bump the document version and add a version-history row summarising the revision.
7. Check that cross-references still resolve (no dangling IDs).
8. Save the result as `round-<k+1>.md`, then go back to step 2.

Revise yourself as lead: a revision needs the whole document in view. Delegate only isolated, mechanical sub-edits.

### 5. Select the final version
1. Take the round with the **highest round total**. On a tie, take the **earliest** round. Round 1, the unrevised input, can win.
2. Restore that round's snapshot as the working SRS if it is not already the latest.
3. If the selected version does not have every median ≥ 8, say so plainly in the report. Never claim the bar was met.

### 6. Report
Give the user:

1. **Score progression table:** the ten metrics as rows and the rounds as columns (Round 1 … Round N), each cell the median score. Add a **Total** row, and a **Graders' verdicts** row (for example "REVISE ×3").
2. **Stop reason:** "all medians ≥ 8 at Round k" or "round cap (N) reached".
3. **Counts:** rounds run and revisions made.
4. **Per-revision summary:** for each revision, the main changes in 3–6 bullets, tied to the findings that prompted them.
5. **Selected version:** which round, its total, its ten metric scores, and its file path. If an earlier version won, say why the later ones scored lower.
6. **Threshold statement:** whether every metric in the selected version is ≥ 8. If not, list the metrics below 8 and the open findings behind them.
7. **Open owner decisions:** the Proposed decisions the owner must confirm before the SRS can be signed.

Keep each grader's raw scores in the scores file and offer them on request; the report shows medians.
