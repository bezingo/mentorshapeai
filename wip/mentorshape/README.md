---
slug: mentorshape
type: umbrella PCP (--pcp --multi)
backlog_item: none yet [ASSUMPTION - the mentorshape repo has no backlog file; create one item per build unit in _build-scope.md when the SDD process is adopted]
status: published for review
owner: Hassanain (product)
code_base: bezingo/mentorshapeai @ cursor/m0-school-pilot-mvp-7931 (16508a7)
updated: 2026-12-06
---

# mentorshape · Product Clarity Package (umbrella)

mentorshape is one loop for mentors and mentees: claim a handle, publish a OneLink, get a booking or request, meet, get AI notes, act on the steps, and keep a weekly streak. A UAE university buys it for one cohort, verifies its students and alumni, approves AI-suggested pairs and gets a term report.

This PCP replaces the HaveTML drafts PRD-01 to PRD-05 (19 Oct 2026) as the product-to-engineering handoff. Engineering starts each build unit in [_build-scope.md](_build-scope.md) as its own SDD cycle.

## Umbrella map

| Stage (user journey) | Sub-feature | Was | DoR | Prototype | Build status in code |
|---|---|---|---|---|---|
| Get in, OneLink, offers, find, meet, follow through | [01-core-loop](01-core-loop/README.md) | PRD-01 | **PASS** (10/10) | [01 prototype](01-core-loop/05-prototype/index.html) · 19 flows | Partial. Tables and routes exist. The session page does not close the loop. |
| University workspace, verify, programmes, matching, dashboard, report | [02-org-pilot](02-org-pilot/README.md) | PRD-02 | **PASS** (10/10) | [02 prototype](02-org-pilot/05-prototype/index.html) · 18 flows | Partial. The dashboard and term report break the privacy boundary today. |
| Google Calendar, Meet links, LinkedIn import, notetaker | [03-connected-accounts](03-connected-accounts/README.md) | PRD-03 | **NOT READY**: row 5 (live API check not run) | [03 prototype](03-connected-accounts/05-prototype/index.html) · 11 flows | Partial. Calendar is read-only. No Meet links. |
| Approval-first outreach (paid) | [04-reach](04-reach/README.md) | PRD-04 | **NOT READY**: row 5 (live API check not run; data provider not chosen) | [04 prototype](04-reach/05-prototype/index.html) · 12 flows | Missing |
| Arabic and right to left, everywhere | [05-arabic-rtl](05-arabic-rtl/README.md) | PRD-05 | **PASS** (10/10) | [05 prototype](05-arabic-rtl/05-prototype/index.html) · 10 flows | Partial. 18 of 48 pages translated. Direction is set client-side only. |

DoR is graded per sub-feature. Rows 3 to 8 come from each sub-feature's own files. Rows 1, 2, 9 and 10 inherit from the umbrella.

## Umbrella DoR (shared rows)

| # | Question | Answered by |
|---|---|---|
| 1 | Who is this for? | [01-icp.md](01-icp.md) |
| 2 | What problem, and how do we know it is real? | [00-problem-statement.md](00-problem-statement.md) |
| 3 | What does the experience look like? | Each sub-feature `05-prototype/` (clickable, "Try these flows") |
| 4 | Human vs agentic steps, and where are the prompts? | [02-recipe.md](02-recipe.md) (macro) + each sub-feature `02-recipe.md` (verbatim prompts) |
| 5 | Where is data saved? | [04-4f.md §File](04-4f.md) + each sub-feature 4F (and PRD §6.1 / §6.2 for 03 and 04) |
| 6 | What triggers it? | [04-4f.md §Fire](04-4f.md) |
| 7 | How does the workflow run? | [04-4f.md §Flow](04-4f.md) |
| 8 | How is output surfaced? | [04-4f.md §Frame](04-4f.md) |
| 9 | What metric proves it works, and what is the threshold? | [03-prd.md §9](03-prd.md): loop completion ≥ 40% of pairs in the beta |
| 10 | What are we deliberately NOT building? | [03-prd.md §10](03-prd.md) |

## Files

| File | What it holds |
|---|---|
| [intent.md](intent.md) | Why this shape, where it lands, what it is wired to |
| [00-problem-statement.md](00-problem-statement.md) | The broken lifecycle, evidence, one sentence |
| [01-icp.md](01-icp.md) | University careers office first. Students, alumni, paid and reverse mentors. |
| [02-recipe.md](02-recipe.md) | Macro chain A1 to F1: 9 human steps, 5 agentic steps |
| [04-4f.md](04-4f.md) | System File, Fire, Flow, Frame, with known defects |
| [03-prd.md](03-prd.md) | System goals, N1 to N10, Metric That Matters, golden sets, anti-objectives |
| [_build-scope.md](_build-scope.md) | 16 build units, ordered by leverage, one SDD cycle each |

## Launch-blocking defects found in code (6 Dec 2026)

These come from reading the code, not from running it. Each is in [_build-scope.md](_build-scope.md), unit 0 or the unit named.

1. RLS policies call `public.get_profile_id()`, which no migration defines (unit 0).
2. `proxy.ts:12-33` blocks crons, webhooks, guardian links and `/join` for requests without a cookie (unit 0).
3. The term report and dashboard expose per-pair ratings with names, and goal titles, to staff (unit 7, N1).
4. Programme pairs skip both-accept: the review screen creates the collaboration directly (unit 6).
5. Guardian consent is never sent from onboarding. A missing date of birth counts as adult (unit 3, N4).
6. The notes route accepts any transcript without checking consent (unit 2, N2).
7. mentorshape.life returned Cloudflare 522 on 6 Dec 2026 (unit 0).

## Open items (decisions for the user)

These are the cross-cutting decisions. Each sub-feature README lists its own in full.

| # | Decision | Blocks |
|---|---|---|
| 1 | University or school first for the first pilot? | 02 pilot shape, N4 main path |
| 2 | Are under-18 students in the pilot cohort? How should a missing date of birth be treated? (Recommendation: treat as a minor until provided.) | N4, 02, 03 recording, 04 Reach |
| 3 | Which UAE university and faculty first, and who is the champion? | Pilot start |
| 4 | Payment provider for UAE payouts, and the platform fee %. | 01 paid offers, unit 13 |
| 5 | Hosting region for the data-sharing agreement (`[REGION]`). | 02 DSA, 03 transcripts |
| 6 | Four fixed goal categories or free tags? | 01 sharpener, Discover filters |
| 7 | Mentor approval before appearing in Discover, or open sign-up? | 01 Discover |
| 8 | Default notes language: the reader's app language or the language spoken? | 01, 03, 05 |
| 9 | May staff see which pairs have not met, or only the count? | 02 dashboard, N1 |
| 10 | Who runs the legal review (UAE data protection, GDPR, anti-spam) for the notetaker and Reach? | 03 release, 04 build start |
| 11 | Which base branch for SDD cycles: merge the pilot branch into `main` first? | All units |

Full lists: [01](01-core-loop/README.md) (12) · [02](02-org-pilot/README.md) (13) · [03](03-connected-accounts/README.md) (14) · [04](04-reach/README.md) (12) · [05](05-arabic-rtl/README.md) (10).

## Not read in full

The competitors doc (51k characters) was read for evidence quotes only. The persona analysis and plan v0.3 on HaveTML are shortened versions; their full copies are in the repo under `docs/features/` and were not re-read.

## Published

- Repo (source of truth): `bezingo/mentorshapeai`, branch `docs/pcp-mentorshape`, folder `wip/mentorshape/`
- HaveTML index: [README](https://havetml.com/f/BfwhU94HF9)
- HaveTML canvas: [mentorshape](https://havetml.com/f/8aZAPwksq2), one card per file
- Prototypes on HaveTML: [01](https://havetml.com/f/fEzmq7queZ) · [02](https://havetml.com/f/g5qXH6mNjg) · [03](https://havetml.com/f/JtxBr3BXN8) · [04](https://havetml.com/f/rU9QnYDWpG) · [05](https://havetml.com/f/tCDrhrMwvh)
- Visibility: circle (the owner's circle only). The earlier [Build brief v1](https://havetml.com/f/yUm8PQyxEF) is superseded by this PCP.
