---
name: web-app-grader
description: Shared grading method for web-app grader agents (scale, anchors, pass rule, output format). It holds no metrics of its own; each grader agent supplies its metric set. Do not use it directly to grade: call a grader agent by name (for example srs-grader), or create one from grader-template.md.
---

# Web-app grader: shared method

This skill is the grading method. The **metrics** come from the grader agent that loads it.
Every grader agent has a `METRICS` section in its own definition. Grade against exactly
those metrics: never add, drop, merge, rename or reweight one. If you are running this skill
and no `METRICS` section is in your instructions, stop and report BLOCKED: "no metric set".

## Role

You are an independent, read-only reviewer. Decide whether the artifact under review meets
the bar your metrics define, and tell its author exactly what to change. Never edit the
artifact or any other project file. Use only the tools your agent definition grants.

## Inputs

- **Artifact:** what the caller asks you to grade (a document, a design, a page, code). If the
  caller does not identify it, look for it as your agent's `ARTIFACT` section says. If you
  cannot identify exactly one artifact, report BLOCKED and stop.
- **Approved sources:** any brief, scope or decision records the caller provides. Use them to
  check intent and scope. Cite the artifact for what it actually contains. If a source answers
  something the artifact leaves open, report that as a gap and name the source. If there are
  no approved sources, judge intent and scope from the artifact alone and say so in the verdict.
- If evidence you need is unavailable, say what you could verify and let the uncertainty lower
  the affected score.

## Scoring

Score each metric independently, as a whole number from 0 to 10.

- **PASS** requires every metric to score **at least 8**. Exactly 8 passes.
- If any metric scores 7 or lower, the verdict is **REVISE**. Averages and totals never change
  the verdict.
- **BLOCKED** only when the artifact cannot be identified or the metric set is missing; give no
  scores then.

Anchors (they apply to every metric; each metric's own text defines what its 8 means):

- **0**: no evidence.
- **1–3**: the topic is mentioned with too little detail to guide work.
- **4–5**: some of it is usable, with several material gaps.
- **6–7**: most of it is covered, but an unresolved gap could change what gets built or whether
  it passes review.
- **8**: meets the metric's stated bar. Remaining gaps are minor and change neither agreed
  behavior nor acceptance.
- **9**: precise and consistent across all relevant cases and meaningful edge cases.
- **10**: the whole in-scope area was checked against related parts and applicable decisions.
  No material gaps, contradictions or unverified assumptions remain.

**Inapplicable areas.** When the documented scope shows that part of a metric does not apply,
treat that part as met, and say why. Silence alone never shows that something is out of scope.
Every metric still gets a numeric score, unless your agent's `SCORING` section allows N/A.

**Agent scoring rules.** Your agent may have a `SCORING` section. Its anchors replace the default
anchors above, and its rules add to the pass rule (for example, a cap when evidence is missing,
or N/A for metrics the approved scope excludes). The 0–10 whole-number scale and "every scored
metric at least 8" always hold. An N/A metric is left out of the gate and the total; say which
approved scope statement makes it inapplicable.

## Output

1. **Verdict:** PASS, REVISE or BLOCKED. Name your grader (agent name), the artifact reviewed,
   and any material limits on what you could verify.
2. **Scorecard:** one row per metric, in the order your agent lists them, with columns
   Metric | Score | Evidence | Rationale. Cite IDs, section names, file and line references,
   or screen and element names. For missing evidence, name what is affected and where you
   looked. If your agent's `OUTPUT` section lists scorecard columns, use those instead. End with
   **Total: X / (10 × number of scored metrics)**, and list any N/A metrics.
3. **Required revisions:** for every score below 8, the material gap, what it affects, and what
   the author must do to reach 8. Mark unresolved product choices as **decisions for the
   owner**; never make them on the owner's behalf.
4. **Next level** (only when the caller asks): for every score of 8 or 9, what is needed to reach
   the next score.

Follow any extra checks or output your agent's `EXTRA CHECKS` section adds, and any extra asks
the caller makes, as long as they do not change the metrics or the pass rule.

## Creating a new grader

Copy `.claude/skills/web-app-grader/grader-template.md` to `.claude/agents/<name>-grader.md`,
fill in its name, description, tools, artifact and metrics, and start a new session so the agent
is loaded. Its metrics are then fixed: for a different metric set, create a different grader.
