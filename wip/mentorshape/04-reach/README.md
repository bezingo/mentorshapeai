---
slug: mentorshape-reach
umbrella: mentorshape
backlog_item: none yet [ASSUMPTION - the mentorshape repo has no backlog file; create one when the SDD process is adopted]
status: shaping
owner: Hassanain (product)
updated: 2026-12-06
---

# 04 · mentorshape Reach

Reach is a paid add-on, released in phase 2 after launch, that helps an adult get a session with someone outside their network. The user starts a campaign from a goal, approves each person on a short list (50 at most), and approves each message that mentorshape AI drafts: a personal first message and two follow-ups. Code sends each approved message from the user's own Gmail, at most 40 a day, inside the recipient's working hours, with an honest footer and a one-click opt-out. Any reply stops the sequence. mentorshape AI sorts the reply and drafts an answer for the user to approve, and a yes becomes a guest booking. An opt-out blocks that person for every mentorshape user, permanently. Reach is never available to anyone under 18 or inside a school programme (system N4). It needs a legal review (UAE data protection law, GDPR, anti-spam rules) before the build starts. **No Reach code exists today.**

Inherits the problem and the ICP from the umbrella: [../00-problem-statement.md](../00-problem-statement.md) and [../01-icp.md](../01-icp.md). Reach serves ICP 5 (Priya, self-paying upskiller) and side 3b (Sara, paid mentor), both later than the primary ICP.

## Files

| File | What it holds |
|---|---|
| [02-recipe.md](02-recipe.md) | Steps S0–S18 tagged H/C/A, with the two Proposed `[A]` prompts and schemas |
| [04-4f.md](04-4f.md) | File, Fire, Flow, Frame for Reach |
| [03-prd.md](03-prd.md) | F1–F15 (was R1–R15), N4.1–N4.9, connector checks, periods, edge cases, metric, golden sets, anti-objectives |
| [05-prototype/](05-prototype/) | Clickable prototype with 12 flows |

## Definition of Ready

| # | Question | Answer | Status |
|---|---|---|---|
| 1 | Who is this for? | [../01-icp.md](../01-icp.md) (umbrella); Reach readers in [03-prd.md §4](03-prd.md#4-users) | Answered |
| 2 | What problem, and how do we know it is real? | [../00-problem-statement.md](../00-problem-statement.md) (umbrella); ICP 5 pain "Cold outreach goes nowhere" and the empty "off-roster outreach" column in the competitor matrix ([03-prd.md §4](03-prd.md#4-users)) | Answered |
| 3 | What does the experience look like? (clickable) | [05-prototype/index.html](05-prototype/index.html), flows in [05-prototype/README.md](05-prototype/README.md#flows); all 12 run on 2026-12-06 | Answered |
| 4 | Which steps are human versus agentic, where are the prompts? | [02-recipe.md](02-recipe.md): 6 `[H]`, 2 `[A]` (S6 draft, S11 reply class), verbatim Proposed prompts and schemas | Answered |
| 5 | Where is data saved? | [04-4f.md §File](04-4f.md#file-where-data-is-saved), [03-prd.md §6.1–6.2](03-prd.md#61-connector-checks) | **Open**: live API checks (§6.1 step 0.5) not yet run; the data provider is undecided |
| 6 | What triggers it? | [04-4f.md §Fire](04-4f.md#fire-what-triggers-it) | Answered |
| 7 | How does the workflow run? | [04-4f.md §Flow](04-4f.md#flow-how-it-runs) | Answered |
| 8 | How is output surfaced? | [04-4f.md §Frame](04-4f.md#frame-how-output-is-surfaced) | Answered |
| 9 | What metric proves it works + threshold? | [03-prd.md §9](03-prd.md#9-metric-that-matters-and-eval): booked sessions per 100 contacted ≥ 8, with opt-out and complaint guardrails; `gs-reach-draft-v1`, `gs-reach-reply-class-v1` | Answered (thresholds are hypotheses) |
| 10 | What are we deliberately NOT building? | [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives) | Answered |

**Grade: NOT READY. Open row: 5.** The live read-only API checks (Gmail send and read scopes, the data provider, Unipile) are recorded as `[ASSUMPTION - not yet run]` with the exact calls, and the data provider is not chosen. Row 5 passes when those calls are run with real test keys and the results are written into §6.1. Separately, the legal review is a **launch and build gate**, not a DoR row: even at PASS, the build MUST NOT start before legal sign-off.

## Open items

Questions only the user can decide.

1. **Legal review.** Who runs the review of the UAE data protection law, GDPR for EU contacts, anti-spam rules per sending country, and the legitimate-interest assessment, and by when? How long are per-person records (source, date, messages, opt-out) kept? Build MUST NOT start before sign-off.
2. **Pricing.** Monthly add-on (credits), or a fee only when a session is booked? (F12, flows doc §17)
3. **Sending identity.** The user's own mailbox only, or also a mentorshape sending domain? (Flows doc §17.) This PCP assumes the user's mailbox only.
4. **LinkedIn.** Assisted sending from the user's profile, or manual copy-and-send only? And is it still wanted after the review? (F14, F15)
5. **Data provider.** Which licensed people-data and enrichment provider (`[DATA PROVIDER]`), and which public web source?
6. **Replies before the restricted Gmail scope.** Until Google approves reading replies, may the user tap "They replied" to stop the sequence, or does Reach wait for the scope before launch? (F7, F8)
7. **Spam complaints.** A personal Gmail account gives no complaint feed. Is counting "Report as spam" on the opt-out page (plus `opt_out` replies that say spam) acceptable for the 2-complaint auto-pause and the 1-per-1,000 guardrail? (F13)
8. **Mentors finding mentees.** May a mentor use Reach to find paying mentees? PRD-04 frames Reach as reaching people you want to learn from; selling to strangers carries more anti-spam risk. Not drawn until decided.
9. **Member consent.** Must mentorshape members opt in to be found and contacted through Reach, and is that on or off by default?
10. **Source conflicts kept open.** PRD-04 says follow-ups on day 4 and day 9 and approval of each message; the flows doc says "about three weeks" and approval of "the message template". This PCP follows PRD-04. PRD-04 gives "15 minutes" as the example ask, the flows doc "30 minutes"; this PCP lets the user choose, default 15 `[ASSUMPTION]`. Confirm.
11. **Outlook.** The flows doc lists Gmail or Outlook; PRD-04 lists Gmail only for P0. Confirm Outlook stays out of this milestone.
12. **Stop rule.** Confirm the proposed system-wide pause when opt-outs reach 3 per 100 or complaints 1 per 1,000 in any week ([03-prd.md §9.1](03-prd.md#91-metric-that-matters)).
