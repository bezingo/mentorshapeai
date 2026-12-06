---
slug: 01-core-loop
umbrella: mentorshape
backlog_item: none yet [ASSUMPTION - the mentorshape repo has no backlog file; create one when the SDD process is adopted]
status: ready
owner: Hassanain (product)
updated: 2026-12-06
---

# 01 · Core loop (mentorshape)

The core loop is the smallest product where a mentee finds a mentor, meets them, keeps the advice and comes back: claim a handle, publish a OneLink, get a request or a booking, meet, get AI notes that both people confirm, work the steps, give two-way feedback and keep a weekly streak. It is sub-feature 01 of the mentorshape umbrella and carries the 46-flow launch slice from Flows & Features section 17 (source: HaveTML PRD-01, 19 Oct 2026). Phase 0 runs the whole loop with free offers only. Paid checkout and payouts (F14, F15) are specified and sit behind the `paid_offers` flag. This slice owns four `[A]` steps: the goal sharpener (B4), the request note (C4), the pre-session brief (D2) and the AI notes (E1).

Who it is for and why: [../01-icp.md](../01-icp.md) and [../00-problem-statement.md](../00-problem-statement.md) (inherited from the umbrella, not repeated here).

## Files

| File | What it holds |
|---|---|
| [02-recipe.md](02-recipe.md) | 35 steps tagged H, C or A, linked to macro steps; verbatim prompts and schemas for the 4 `[A]` steps |
| [04-4f.md](04-4f.md) | File, Fire, Flow, Frame for this slice, with code anchors and the new fields product needs |
| [03-prd.md](03-prd.md) | F1 to F34 with the old PRD-01 IDs, N1.1 to N1.8, edge cases, metric and eval, anti-objectives |
| [05-prototype/index.html](05-prototype/index.html) | Clickable prototype with 19 flows |
| [05-prototype/README.md](05-prototype/README.md) | Screens, Flows table, Not drawn, Status |

## Definition of Ready

| # | Question | Answered by |
|---|---|---|
| 1 | Who is this for? | [../01-icp.md](../01-icp.md) (umbrella); slice readers in [03-prd.md §4](03-prd.md#4-users) |
| 2 | What problem, and how do we know it is real? | [../00-problem-statement.md](../00-problem-statement.md) (umbrella) |
| 3 | What does the experience look like? (clickable) | [05-prototype/index.html](05-prototype/index.html), flows in [05-prototype/README.md](05-prototype/README.md#flows) |
| 4 | Which steps are human and which are agentic, and where are the prompts? | [02-recipe.md](02-recipe.md): summary table and the four `[A]` sections |
| 5 | Where is data saved? | [04-4f.md §File](04-4f.md#file-where-data-is-saved); PRD [§6.1](03-prd.md#61-connector-checks) says "Not a data source" |
| 6 | What triggers it? | [04-4f.md §Fire](04-4f.md#fire-what-triggers-it) |
| 7 | How does the workflow run? | [04-4f.md §Flow](04-4f.md#flow-how-it-runs) |
| 8 | How is output surfaced? | [04-4f.md §Frame](04-4f.md#frame-how-output-is-surfaced) |
| 9 | What metric proves it works + threshold? | [03-prd.md §9](03-prd.md#9-metric-that-matters-and-eval): loop completion rate, Phase 0 gate 2 complete loops, Phase 1 gate 40%, golden set per `[A]` step |
| 10 | What are we deliberately NOT building? | [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives) |

**Grade: PASS (10/10, clickable).** All 19 flows were run start to end on 2026-12-06 at 1512 px, 1280 px and 375 px (flow 19 at 1512 px and 375 px), with zero JavaScript errors. No fill-in tokens or bracket placeholders remain in the markdown. The open items below do not block the grade. They block specific requirements, named in each row, and the paid-flag requirements stay off until they are decided.

## Open items (decisions only the user can make)

| # | Question | Blocks | Source |
|---|---|---|---|
| 1 | Which payment provider for UAE payouts and multi-currency checkout, and what platform fee on paid offers? | F14, F15, F23 refunds; switching on `paid_offers` | PRD-01 open questions (`[PAYMENT PROVIDER]`, `[FEE]`) |
| 2 | Four fixed categories (finance, career, personal growth, entrepreneurship) or free tags? | F4 sharpener input, F17 filters | PRD-01 vocabulary table |
| 3 | Mentor quality: open sign-up, or approval before appearing in Discover? | F17, F18 | PRD-01 and Flows & Features §17 |
| 4 | Can a mentee message a mentor before booking or before a request is accepted? | F19, F29 thread | PRD-01 and Flows & Features §17 |
| 5 | Video: in-app call room, or Meet and Zoom links with a recorder service? | F24, F26 transcript path (shared with 03-connected-accounts) | Flows & Features §17 |
| 6 | Pre-session brief: ship it in the beta (the generator exists) or keep it V2 as Flows & Features says? | F34 priority (P2 today) | Flows & Features flows 76 and 102, against macro step D2 |
| 7 | Which language is the request note drafted in when mentee and mentor languages differ? The recipe proposes the mentee's language for the note and the mentor's for the fit summary. | R13 prompt, `gs-request-note-v1` | This PCP, marked `[ASSUMPTION]` in [02-recipe.md](02-recipe.md) |
| 8 | Default free reschedule or cancel window. The prototype uses 12 hours; nothing in the source decides it. | F23 policy text | This PCP |
| 9 | When one person edits notes after the other confirmed, must the other confirm again (and does the 72-hour clock restart)? | F27 | This PCP, marked `[ASSUMPTION]` in [03-prd.md §8](03-prd.md#8-edge-cases) |
| 10 | Who owns the match-reasons prompt (macro C2) for Discover outside programmes: 01 or 02? The umbrella eval table names 02; the umbrella recipe tags it `01·F18`. This PCP assumes 02 writes it and 01 shows it. | F18 | [../02-recipe.md](../02-recipe.md) C2, [../03-prd.md §9.4](../03-prd.md#94-eval-per-a-step) |
| 11 | When one person has not given feedback, when do reminders go out? The PRD uses 24 and 72 hours as a starting point. | F28 reminder timing | This PCP, marked `[ASSUMPTION]` in [03-prd.md §8](03-prd.md#8-edge-cases) |
| 12 | How long does a guest claim link stay valid? The PRD uses 7 days to match request expiry. | N1.5, F3 | This PCP, marked `[ASSUMPTION]` in [03-prd.md §5.2](03-prd.md#52-non-functional) |
