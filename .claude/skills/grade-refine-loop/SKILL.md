---
name: grade-refine-loop
description: Iteratively grade and revise an artifact with three independent copies of a named grader agent per round (for example srs-grader), for at most 5 rounds or until every metric's median score is at least 8, then keep the highest-scoring version and report the score progression. Use when asked to improve, refine or iterate an SRS, design or other artifact until it passes a grader's metrics.
---

# Grade-refine loop

Grade an artifact, revise it, and grade it again until it passes or the round cap is reached.
Then keep the best version and report how the scores moved.

The **grader** decides the metrics. Each grader agent (`.claude/agents/*-grader.md`) owns a
fixed metric set and grades with the shared `web-app-grader` method. This loop never changes
the metrics or how a single grade is scored, and it uses one grader for the whole run.

## Inputs

- **Grader:** the grader agent's name, for example `srs-grader`. If the caller does not name
  one, pick the grader whose description matches the artifact; if none or several match, ask.
- **Artifact:** the thing to improve. If the caller does not name it, locate it as the grader's
  `ARTIFACT` section says. If there is not exactly one candidate, ask.
- **Approved sources:** any brief, scope or decision records the caller provides. Pass them to
  every grader. If none exist, say so to the graders.
- **Max rounds:** 5 unless the caller sets another number.

## Definitions

- **Round:** one grading of one version by three graders. Round 1 grades the artifact as given.
  Round k (k ≥ 2) grades the version produced by revision k − 1.
- **Revision:** one edit pass between two rounds. N rounds have at most N − 1 revisions.
- **M:** the number of metrics the grader owns (read it from its `METRICS` section).
- **Metric score for a round:** the median of the three graders' scores for that metric.
- **Round total:** the sum of the M metric scores for that round (maximum 10 × M).
- **N/A metrics:** if the grader allows N/A, a metric is N/A for a round when at least two of the
  three graders mark it N/A; it is then left out of the medians check and the total (note the
  reduced maximum). Otherwise take the median of the numeric scores given.

## Procedure

### 1. Set up
1. Create a snapshot folder **outside version control**, for example `<scratchpad>/grade-loop/`.
   If the repository is public, or the artifact holds client data, do not commit snapshots;
   keep the working copy in a git-ignored path and tell the user.
2. Save the input as `round-1.<ext>`. If it is not text you can edit (a PDF, for example), keep
   it as the Round 1 snapshot; revision 1 produces the first Markdown version.

### 2. Grade a round
1. Launch three subagents of the chosen grader type **in parallel, in one message**, with the
   same prompt. They must not see each other's output or earlier rounds' results.
2. The prompt gives:
   - the artifact path (or URL), and the approved sources with how to read them;
   - what the sources are and how far they are approved (for example, "unsigned meeting
     summary; decisions in the register are writer-proposed defaults");
   - the required output: Verdict, Scorecard and Required revisions, per the shared method;
   - the extra asks: the **Next level** section (what each 8 or 9 needs to reach the next
     score); verify every worked example and number arithmetically; check that every
     acceptance check agrees with what it verifies and can run in the order written.
3. When all three report, record each grader's M scores and the per-metric medians in a scores
   file in the snapshot folder. Compute the round total.

### 3. Check termination
Stop when **either** holds, whichever comes first:
- every metric's median for this round is **≥ 8**; or
- this round's number equals **max rounds**.

Otherwise revise (step 4) and grade the next round (step 2).

### 4. Revise
1. **Merge the findings** of the three graders. Remove duplicates. Work in this order:
   1. metrics whose median is below 8;
   2. findings raised by two or more graders;
   3. the "next level" items for the lowest metrics.
2. **Fix what the author can fix:** contradictions, missing rules, checks that cannot run as
   written, wrong values, incomplete examples, missing traceability.
3. **Never decide for the product owner.** When a finding needs a product choice, add it to the
   decision register with a sensible default marked **Proposed**, and build on that default.
   Never write that the owner approved anything they have not approved.
4. **Recompute every number you add or change** and cross-check it against what it illustrates.
5. **Edit mechanically and safely.** For many edits, use a script in the scratchpad where each
   replacement asserts that its old text occurs exactly once. Anchor table-row matches at the
   start of a line (`\n| ID |`), because the same ID often appears in other tables.
6. Bump the document version and add a version-history row summarising the revision, where the
   artifact has them.
7. Check that cross-references still resolve.
8. Save the result as `round-<k+1>.<ext>`, then go back to step 2.

Revise yourself as lead: a revision needs the whole artifact in view. Delegate only isolated,
mechanical sub-edits.

**When the artifact is code** (for example with `code-grader`): a revision is a code change.
Plan the fixes as lead, delegate them per the routing in `CLAUDE.md`, and review the diff and
run the tests before the next round. Each round's snapshot is a commit on the working branch
(record its hash in the scores file) instead of a file copy; restoring a version means checking
out that commit's tree, never rewriting history. Never change the SRS or acceptance criteria to
make the code pass.

### 5. Select the final version
1. Take the round with the **highest round total**. On a tie, take the **earliest**. Round 1, the
   unrevised input, can win.
2. Restore that snapshot as the working artifact if it is not already the latest.
3. If it does not have every median ≥ 8, say so plainly. Never claim the bar was met.

### 6. Report
1. **Grader used** and its M metrics.
2. **Score progression table:** metrics as rows, rounds as columns, each cell the median. Add a
   **Total** row (out of 10 × M) and a **Graders' verdicts** row (for example "REVISE ×3").
3. **Stop reason:** "all medians ≥ 8 at Round k" or "round cap (N) reached".
4. **Counts:** rounds run and revisions made.
5. **Per-revision summary:** 3–6 bullets per revision, tied to the findings behind them.
6. **Selected version:** which round, its total, its metric scores and its file path. If an
   earlier version won, say why later ones scored lower.
7. **Threshold statement:** whether every metric in the selected version is ≥ 8; if not, the
   metrics below 8 and the open findings behind them.
8. **Open owner decisions:** the Proposed decisions the owner must confirm.

Keep each grader's raw scores in the scores file and offer them on request; the report shows
medians.
