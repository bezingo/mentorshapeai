---
slug: 02-org-pilot
umbrella: mentorshape
backlog_item: none yet [ASSUMPTION - the mentorshape repo has no backlog file; create one when the SDD process is adopted]
status: PASS (DoR 10/10, prototype clickable, open product items listed below)
owner: Hassanain (product)
updated: 2026-12-06
---

# 02 · University and org pilot

One UAE university runs one faculty or cohort through mentorshape for one term. Staff request a pilot, create a workspace, prove they own the email domain, import a roster and send invites in English or Arabic. Students verify with a code sent to their university email; alumni without one send evidence to a staff queue. Verified members get a badge on their OneLink. Staff create a programme, code ranks candidate pairs, mentorshape AI writes 1 to 3 plain reasons per pair, staff swap or approve, and intros go out in bulk in each person's language. Nothing starts until both people accept, and a declined pair returns to the pool. The careers office gets a dashboard and a one-page term report made of counts only. It never sees notes, recordings, messages or feedback. Flows 161 to 180.

Inherited from the umbrella, not repeated here: [problem statement](../00-problem-statement.md) and [ICP](../01-icp.md). Macro recipe: [../02-recipe.md](../02-recipe.md) (this slice owns A1, A2, B3, C1 to C3 and C5 for programmes, and F1).

## Files

| File | What it holds |
|---|---|
| [02-recipe.md](02-recipe.md) | 20 steps S1 to S20 tagged H / C / A, with code anchors; the one `[A]` step (S14, match reasons) with proposed prompts and schema |
| [04-4f.md](04-4f.md) | File, Fire, Flow, Frame for this slice; what the org may and may never read |
| [03-prd.md](03-prd.md) | F1 to F18 (was U1 to U18), N2.1 to N2.8, edge cases, metric and golden set, anti-objectives |
| [05-prototype/](05-prototype/) | Clickable HTML prototype with 18 flows |

## Definition of Ready

| # | Question | Answer |
|---|---|---|
| 1 | Who is this for? | [../01-icp.md](../01-icp.md) (umbrella), readers in [03-prd.md §4](03-prd.md#4-users) |
| 2 | What problem, and how do we know it is real? | [../00-problem-statement.md](../00-problem-statement.md) (umbrella) |
| 3 | What does the experience look like? (clickable) | [05-prototype/index.html](05-prototype/index.html), flows in [05-prototype/README.md](05-prototype/README.md#flows). All 18 flows run on 2026-12-06 at 1512, 1280 and 375 px. |
| 4 | Which steps are human vs agentic, where are the prompts? | [02-recipe.md](02-recipe.md): 9 `[H]`, 1 `[A]` (S14, [prompts](02-recipe.md#s14-detail-match-reasons-writer)), 10 `[C]` |
| 5 | Where is data saved? | [04-4f.md §File](04-4f.md#file-where-data-is-saved) |
| 6 | What triggers it? | [04-4f.md §Fire](04-4f.md#fire-what-triggers-it) |
| 7 | How does the workflow run? | [04-4f.md §Flow](04-4f.md#flow-how-it-runs) |
| 8 | How is output surfaced? | [04-4f.md §Frame](04-4f.md#frame-how-output-is-surfaced) |
| 9 | What metric proves it works + threshold? | [03-prd.md §9](03-prd.md#9-metric-that-matters-and-eval): pilot activation rate ≥ 42% at day 14; `gs-match-reasons-v1` gates |
| 10 | What are we deliberately NOT building? | [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives) |

**Grade: PASS (10/10).** Every row is answered from these files, the prototype is clickable and every flow reached its end state. The open items below are product decisions. They do not block the DoR, but items 1 to 4 MUST be decided before the SDD cycle for F12, F14 and N2.4 starts, because they change what the org can see.

Known code gaps the build must close first (all marked `[ENHANCEMENT]` in the files): the review screen creates collabs without both-accept; the term report exposes per-pair ratings with names; the dashboard exposes goal and step titles; domains are trusted without proof; the workspace owner is locked out of admin routes; CSV import sends no email; `goal_match` never fires.

## Open items

Questions only the user can decide.

1. **University or school first** for the first pilot? This PRD is written for a university. School first makes the under-18 rules (N2.4) the main path and changes F1, F8 and F11. ([../01-icp.md](../01-icp.md) open ICP questions.)
2. **Are under-18 students in the pilot cohort?** Some UAE first-year students are 17. Today the plan holds them out of matching until guardian consent (N2.4).
3. **May staff see which pairs have not met yet**, so they can chase no-shows as the runbook says for week 2, or only the count? The files say count only (N2.2). Allowing the list widens what the org sees.
4. **Hide small counts?** Should cohort breakdowns hide any count under 5 so a single student cannot be identified?
5. **May a match reason mention the student's goal field** (for example "product management") when staff read it? The goal text itself is never shown.
6. **Does "outcomes reported" include a count of completed steps** (from `action_items`), or only outcomes members report in the week-7 survey?
7. **Price and licence shape** for F18: per member or flat campus licence, and the number.
8. **Reverse-mentoring programmes** (students teaching alumni AI) in the first pilot?
9. **Branding beyond the crest** on the hub? The design guidelines say an org never gets its own brand colour; the PRD-02 draft left it open.
10. **AMA listings in F16** conflict with the system anti-objective "Group sessions, events and AMAs". Drop them, or amend the system PRD?
11. **Timings:** code expiry 15 minutes and 5 tries (F6); intro nudge at 48 hours and expiry at 7 days. Confirm or change.
12. **Is a recorded confirmation of the data-sharing agreement date enough** to unlock CSV import (N2.6)?
13. **Which university and faculty first, and who is the champion?**
