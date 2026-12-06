---
slug: 03-connected-accounts
umbrella: mentorshape
backlog_item: none yet [ASSUMPTION - the mentorshape repo has no backlog file; create one when the SDD process is adopted]
status: shaping
owner: Hassanain (product)
updated: 2026-12-06
---

# 03 · Connected accounts and Meet notetaker

People work from their own accounts. A mentor or mentee connects Google once, with a switch per permission. Bookings then avoid their busy times, land in both calendars with their own Google Meet link, and stay in step when either side moves them. A named bot, "mentorshape notetaker", joins the Meet only when everyone has agreed and nobody is under 18 (or of unknown age), announces itself, and stops at once when anyone asks. Its transcript becomes AI notes that both people review. Typed notes always work. A person can also import their LinkedIn profile or a CV and review every field before saving. Today the code reads Google with read-only scopes, creates no events or Meet links, forces Zoom recording off, and never turns a transcript into notes automatically.

Inherits the problem and the ICP from the umbrella: [../00-problem-statement.md](../00-problem-statement.md) and [../01-icp.md](../01-icp.md). Macro chain: [../02-recipe.md](../02-recipe.md) (steps D1, D3, D4, E1). System PRD: [../03-prd.md](../03-prd.md). Source: [PRD-03 on HaveTML](https://havetml.com/f/dQYnQedXe5).

## Files

| File | What it holds |
|---|---|
| [02-recipe.md](02-recipe.md) | 26 steps in 4 chains, with verbatim prompts for the 2 `[A]` steps |
| [03-prd.md](03-prd.md) | F1–F17, N3.1–N3.10, connector checks, periods, edge cases, metric, anti-objectives |
| [04-4f.md](04-4f.md) | File, Fire, Flow, Frame with code anchors |
| [05-prototype/index.html](05-prototype/index.html) | Clickable prototype, 11 flows |
| [05-prototype/README.md](05-prototype/README.md) | Screens, Flows table, Not drawn, Status |

## Definition of Ready

| # | Question | Answer | State |
|---|---|---|---|
| 1 | Who is this for? | [../01-icp.md](../01-icp.md) (umbrella); readers in [03-prd.md §4](03-prd.md#4-users) | Answered |
| 2 | What problem, and how do we know it is real? | [../00-problem-statement.md](../00-problem-statement.md) (umbrella); slice goals in [03-prd.md §2](03-prd.md#2-goals) | Answered |
| 3 | What does the experience look like? (clickable) | [05-prototype/index.html](05-prototype/index.html), flows in [05-prototype/README.md](05-prototype/README.md#flows); all 11 flows run on 2026-12-06 at 375 px and 1280 px | Answered |
| 4 | Which steps are human and which agentic, and where are the prompts? | [02-recipe.md](02-recipe.md): 9 `[H]`, 2 `[A]` (S17 transcript to notes, S22 profile parsing), verbatim prompts and schemas | Answered |
| 5 | Where is data saved? | [04-4f.md §File](04-4f.md#file-where-data-is-saved), [03-prd.md §6.1](03-prd.md#61-connector-checks) and [§6.2](03-prd.md#62-periods) | **Open.** §6.1 step 0.5 (live read-only API check) has not been run. The calls to run are listed. |
| 6 | What triggers it? | [04-4f.md §Fire](04-4f.md#fire-what-triggers-it) | Answered |
| 7 | How does the workflow run? | [04-4f.md §Flow](04-4f.md#flow-how-it-runs) | Answered |
| 8 | How is output surfaced? | [04-4f.md §Frame](04-4f.md#frame-how-output-is-surfaced) | Answered |
| 9 | What metric proves it works, and what is the threshold? | [03-prd.md §9](03-prd.md#9-metric-that-matters-and-eval): calendar-ready booking rate ≥ 98%, notetaker hard gates, golden sets `gs-session-notes-v1` (shared with 01) and `gs-profile-import-v1` | Answered |
| 10 | What are we deliberately NOT building? | [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives) | Answered |

**Grade: NOT READY.** Open row: **5**. The live read-only API check (PRD §6.1 step 0.5) needs a test Google Workspace account, a test consumer Gmail account and a test LinkedIn account. Run the 8 listed calls, record the results and the date, and row 5 closes. No unfilled template tokens remain.

## Open items

Questions only the user can decide.

| # | Question | Blocks |
|---|---|---|
| 1 | Does this sub-feature own LinkedIn and CV profile import (F17), or does 01 onboarding? At what priority? The source PRD-03 sends LinkedIn to PRD-04. The umbrella PRD puts "LinkedIn import" here. | F17 |
| 2 | Keep the Apify and Firecrawl LinkedIn scrapers for profile import, or use only LinkedIn sign-in (name, photo, email) plus CV upload? The flows doc says profiles are "never from scraping LinkedIn against its terms". | F17, S21 |
| 3 | Which meeting-bot provider: Recall.ai or another? Price per recorded hour is `[PRICE]`. (Source open question.) | F10–F13 |
| 4 | Will the notetaker also join sessions on a mentor's own Zoom, or only Meet links created by mentorshape? (Source open question.) | F10, F15 |
| 5 | Default retention for transcripts: 30 or 90 days? (Source open question.) | F13, F14 |
| 6 | If the mentor has not connected Google, whose calendar hosts the event and the Meet link: the mentee's, or a mentorshape calendar? | F3, F4 |
| 7 | When a mentor's Google token has expired, keep offering slots from the last busy data (with a warning to the mentor), or hide slots until they reconnect? | F6 |
| 8 | If someone revokes consent mid-call, keep the part already transcribed for notes, or delete it? | F11, F13 |
| 9 | If a third person joins the Meet without consent, does the bot pause and ask, or leave? | F10, F11 |
| 10 | If a session event is deleted in Google, cancel the session automatically, or ask both people? | F2 |
| 11 | When recording is declined, show who said no, or only "Not everyone agreed"? | F8 |
| 12 | Hosting region for transcripts and recordings (`[REGION]`). | N3.10 |
| 13 | Who runs the legal review (UAE data protection law, GDPR) before the notetaker ships, and by when? | N3.9, release 2 |
| 14 | Are under-18 students in the first pilot cohort? (Umbrella open question.) | F16 scope |

## Code facts the umbrella should correct

| Umbrella says | Code shows |
|---|---|
| `ConsentGate` is the unmounted recording-consent UI ([../02-recipe.md](../02-recipe.md) step D3) | `components/consent/ConsentGate.tsx:34` is the age and guardian gate (it calls `/api/safeguarding/consent`). There is no recording-consent UI at all. |
| Busy blocks are "busy times" | Sync reads full events with `events.list` (`lib/google/calendar-client.ts:207`) and stores event titles in `calendar_busy_blocks.summary` (`015:89`, written at `app/api/mentor/calendar/callback/route.ts:174`). |
| `check_recording_eligibility` blocks minors (system N2) | A missing date of birth counts as an adult: `is_minor` returns null (`029:153-154`) and the check coalesces null to false (`029:196`). It also covers mentor and mentee only, not guests. |
| LinkedIn OAuth import exists | The callback exists (`app/api/auth/linkedin/callback/route.ts:21`), but nothing in the UI starts it. The UI imports by URL through Apify (`components/profile/profile-import-section.tsx:66`). The OAuth path never calls the LLM parser. |
| Google push keeps sync fresh | Push channels expire after 7 days and are renewed only on a manual sync (`app/api/mentor/calendar/sync/route.ts:148`). No cron calls `getConnectionsNeedingRenewal` (`lib/google/calendar-webhooks.ts:252`). |
| AI notes need only the webhook trigger (01·F26) | The summary route takes the transcript from the request body (`app/api/focuses/[id]/summary/generate/route.ts:114`), never reads `transcript_url`, and never checks consent. |
| Calendar connect is a mentor step | It is mentor-only today: the card is on the mentor availability page and the callback error path sends everyone to `/mentor/onboarding` (`app/api/mentor/calendar/callback/route.ts:17`). One account and one calendar per person (`015:32`, `015:37`). |
| (not stated) | All-day events are converted to UTC midnight (`lib/google/calendar-client.ts:241-246`), which is 4 hours off for Asia/Dubai. |
| Golden sets in [../03-prd.md §9.4](../03-prd.md) | Add `gs-profile-import-v1` for the profile-parsing `[A]` step (S22). |
