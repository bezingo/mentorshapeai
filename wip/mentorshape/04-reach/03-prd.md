# 03 · PRD: mentorshape Reach (04)

> Sub-feature 04 of the [mentorshape umbrella](../03-prd.md). It supersedes the HaveTML draft [PRD-04 · mentorshape Reach](https://havetml.com/f/YKEkdGzAvZ) (19 Oct 2026) as the source for engineering. Requirements R1–R15 are renumbered F1–F15 in source order; the "Was" column keeps the old ID.
> Release phase **2 · After launch**. Paid. Invited users only. **Build MUST NOT start before the legal review is signed off** (§10, README Open items).

## 1. Summary

Reach helps an adult user get a session with someone outside their network. The user describes who they want to learn from, approves a short list of people, and approves a personal first message and two follow-ups that mentorshape AI drafts. Code sends each approved message from the user's own Gmail, at most 40 a day, stops on any reply or opt-out, and turns a yes into a booked session.

## 2. Goals

- A paying user gets real conversations: 8 or more booked sessions per 100 people contacted.
- Reach never feels like spam: under 3 opt-outs per 100 contacted, and under 1 spam complaint per 1,000 sends.
- Reach pays for itself: 2 or more booked sessions per paying Reach user per month.
- Nothing is ever sent without the user's approval, and nothing is ever sent to a minor or by a minor.

All targets are hypotheses from PRD-04. `[ASSUMPTION - reset after the first 30 invited users have run one campaign each]`

## 4. Users

See [../01-icp.md](../01-icp.md). Reach serves sides that the umbrella marks as later than the primary ICP:

| Reader | Side in 01-icp | Job here |
|---|---|---|
| **Upskiller mentee (Priya)**, 25–40, moving into AI product | ICP 5, self-paying (V2, "NOT the ICP (now)") | "When I can't get a warm intro to the people I need, I want help finding them and a polite, personal first message sent from my own account, so I get a yes without spamming." (JTBD, Priya) |
| **Mentor (Sara)**, paid mentor | Side 3b | Reach the people she wants to learn from, for example fellow alumni who moved into AI product. Using Reach to find paying mentees is not decided (README Open items). |

Excluded by design: anyone under 18, and anyone inside a school (ICP 1b) programme (system N4). The anti-persona (mass outreach) is in [../01-icp.md](../01-icp.md#anti-persona).

## 5. Requirements

### 5.1 Functional

| ID | Was | Requirement | Flows | P | Acceptance | Code today |
|---|---|---|---|---|---|---|
| F1 | R1 | The user MUST be able to start a campaign from one of their goals: who (role, seniority, company type, industry, location), how many sessions, budget, the ask in minutes, message language and tone. | 148 | P0 | A campaign is created from a goal. A campaign holds at most 50 people. | Missing. No Reach store or route. Goals exist (`goals` `001:66`). |
| F2 | R2 | Reach MUST find people and rank them, mentorshape members first, then the licensed provider, then the public web. | 149 | P0 | Each row shows its source, its source date and 1–3 fit reasons that trace to a matched field. People on the do-not-contact list, already contacted by this user, under 18, or in a school org never appear. | Missing. Programme matching (`026:96`) is programme-scoped. `lib/apify.ts:81` and `lib/firecrawl.ts:6` scrape LinkedIn and MUST NOT be reused. |
| F3 | R3 | The user MUST approve, skip or swap each person. | 150 | P0 | Nothing is enriched or sent before approval. A swap brings in the next-ranked person. | Missing |
| F4 | R4 | Reach MUST find a verified work email for each approved person, with its source and date. | 151 | P0 | No personal emails and no phone numbers are stored. A person with no verified work email drops out and is shown as such. | Missing |
| F5 | R5 | mentorshape AI MUST draft the first message and two follow-ups from the goal and the person's public work. The user edits tone and text and approves each message. | 152 | P0 | Drafts carry the AI badge. Every fact in a draft traces to an input field. An edit after approval clears the approval. | Missing. Proposed prompt in [02-recipe.md S6](02-recipe.md). |
| F6 | R6 | Reach MUST send each approved message from the user's own Gmail. | 153, 185 | P0 | The message appears in the user's Sent folder. It includes the OneLink, a one-click opt-out link, a `List-Unsubscribe` header, and says that mentorshape helped send it. | Missing. Google scopes are Calendar read-only (`lib/google/calendar-client.ts:19-22`). Resend (`lib/email/client.ts:54`) sends from the platform and MUST NOT carry Reach messages. |
| F7 | R7 | Reach MUST run a capped follow-up sequence with stop rules. | 154 | P0 | At most one message plus two follow-ups, on day 4 and day 9. Pauses on out-of-office replies. Stops on any reply, a no, an opt-out or a booking. | Missing |
| F8 | R8 | Reach MUST sort replies into yes, later, no and referral (plus out-of-office, opt-out and unclear), and draft an answer for the user to approve. | 155, 188 | P0 | A yes gets a booking link. A referral becomes a new person to approve. Reading replies needs the restricted Gmail scope. | Missing. Proposed prompt in [02-recipe.md S11](02-recipe.md). |
| F9 | R9 | A prospect MUST be able to book a session without an account, then be invited to claim a OneLink. | 156 | P0 | The booking creates a session with source `Reach`. No account is needed to book. | Missing. Booking needs a signed-in user and a collaboration (`app/api/collaborations/[id]/focuses/route.ts:165`). |
| F10 | R10 | Every message MUST link to an opt-out page that works in one click, without sign-in, and handles data requests. | 157 | P0 | One click adds the person to the global do-not-contact list, permanently, for every user. The page says where the data came from and when. A delete request is honoured for every user. | Missing. `proxy.ts:12-33` would redirect a cookieless click to `/sign-in` (system N9). |
| F11 | R11 | The user SHOULD see a Reach dashboard: found, approved, contacted, replied, booked, cost per booked session. | 158 | P1 | The user can pause or stop any campaign. Paused campaigns send nothing. | Missing |
| F12 | R12 | Reach SHOULD be billed as a paid add-on. | 159 | P1 | A monthly add-on or a fee per booked session: **open decision**. A user without the add-on sees the plan gate, not the campaign screens. | Missing. Stripe is a dependency only; `subscriptions` (`001:235`) is unused. |
| F13 | R13 | Reach MUST enforce abuse limits: daily caps, sender reputation checks, auto-pause on complaints, removal for misuse. | 160 | P0 | At most 40 emails a day per user. A campaign auto-pauses at 2 spam complaints. Staff can remove Reach from a user. | Missing |
| F14 | R14 | The user MAY connect LinkedIn in a secure window. | 186 | P2 | Only after the legal and LinkedIn terms review. The user is told plainly that LinkedIn may restrict their account. | Missing. The LinkedIn OAuth at `app/api/auth/linkedin/callback/route.ts:21` imports the user's own profile only. |
| F15 | R15 | Reach MAY send LinkedIn messages and connection notes from the user's profile. | 187 | P2 | Same approval and stop rules. At most 25 messages a day and 15 connection notes a week. Sending pauses itself when LinkedIn asks for a new sign-in. | Missing |

### 5.2 Non-functional

System N1–N10 apply ([../03-prd.md §5.2](../03-prd.md#52-non-functional-system-apply-to-every-sub-feature)). Most relevant: **N4** (no Reach for minors), **N5** (EN/AR), **N6** (analytics), **N7** (idempotent jobs), **N9** (public routes without a session).

Slice requirements below are numbered `N4.n` after this folder (04). They are not sub-items of system N4.

| ID | Requirement | Acceptance |
|---|---|---|
| N4.1 | **Adults only.** Reach MUST be hidden, and every Reach route MUST return 403, for an account where `is_minor` is true or unknown (no date of birth), or that belongs to a school org. Guardian consent does not unlock Reach. | A 17-year-old, a profile with no date of birth, and a member of an `is_school` org each get 403 on every Reach route and see no Reach entry and no upsell. |
| N4.2 | **Approval before any send.** No message leaves without an approval bound to its exact text. | A test edits an approved message and proves the send job refuses it until it is approved again. |
| N4.3 | **Low volume.** At most 50 people per campaign, 3 messages per person, 40 emails per user per day, sent inside the recipient's working hours. LinkedIn (P2): 25 messages a day, 15 connection notes a week. | The 41st approved email of a day is scheduled for the next day. No email is sent outside 09:00–18:00 in the recipient's time zone `[ASSUMPTION - working-hours window to confirm]`. |
| N4.4 | **Global do-not-contact.** The list is checked when people are found and again at send time. It is permanent and covers every user. | A person who opts out from user A's message never receives a message from user B, even if B approved one earlier. |
| N4.5 | **Send once.** A replayed send job MUST NOT send a second copy (system N7). | One provider message ID per approved message. A replayed scheduler run sends nothing new. |
| N4.6 | **Records.** For each contacted person, Reach keeps the source, the date, every message sent, and any opt-out. | The record can be exported for one person on a data request. |
| N4.7 | **Clean data.** Work emails only. No personal emails, no phone numbers, no LinkedIn scraping. | Personal mail domains are rejected at enrichment. No Reach code path calls `lib/apify.ts` or `lib/firecrawl.ts`. |
| N4.8 | **Legal gate.** The Reach release flag MUST stay off in production until the legal review sign-off is recorded. | A production deploy with the flag on and no sign-off record fails the release check. |
| N4.9 | **Language.** Drafts and reply answers are written in the campaign's message language (EN or AR). Summaries and UI follow `profiles.language` (system N5). | Golden sets include AR cases; an AR campaign produces RTL drafts. |

### 5.3 Dependencies and config

| Item | Use | Status |
|---|---|---|
| Gmail API, send scope (`gmail.send`), through 03 | F6 | Not requested today. PRD-03 lists Gmail send (G5) as **P1**; Reach needs it as P0 before phase 2. |
| Gmail API, restricted read scope, plus Google's security assessment | F8 (reply reading) | Not started. "Plan weeks for it" (PRD-03 build notes). |
| Licensed people-data and enrichment provider `[DATA PROVIDER]` with a data-processing agreement | F2, F4 | **Undecided** (README Open items). |
| Public web source | F2 | Undecided. MUST NOT be LinkedIn scraping. |
| Unipile (LinkedIn, plus optional Outlook and IMAP) | F14, F15 | P2. After legal and LinkedIn terms review. |
| OpenAI `gpt-4o-mini` (system default) | S6, S11 | In use for other steps (`OPENAI_API_KEY`). |
| Payment provider | F12 | System-level open item (`[PAYMENT PROVIDER]`). |
| Guest booking and claim (01) | F9 | Missing in 01. |
| Analytics event log (01) | §9.3 events | Missing (`[ENHANCEMENT - N6]`). |
| Legal review: UAE data protection law, GDPR for EU contacts, anti-spam rules per sending country, legitimate-interest assessment, LinkedIn terms | Launch gate | **Not started.** README Open items. |

## 6. Data

See [04-4f.md §File](04-4f.md#file-where-data-is-saved).

### 6.1 Connector checks

Reach lands external data: people and work emails from a provider and the public web, sends and replies through the user's Gmail, and (P2) LinkedIn messages. Per the PCP guide §8:

**Step 0. Registry check.** Not applicable: no Airbyte in this stack.

**Connector kind per source**

| Source | Kind | Why |
|---|---|---|
| mentorshape members | Internal (not a connector) | Reads `profiles`, `affiliations`, `org_members`. Members must allow Reach contact `[ASSUMPTION - member opt-in rule to confirm, README Open items]`. |
| `[DATA PROVIDER]` people search and email verification | Direct API | A vendor API called per campaign and per approved person. It needs a data-processing agreement and per-contact source logging, which a sync connector does not give. |
| Public web | Direct API (provider undecided) | Per-person lookups of public work pages (company site, talks, articles). Never LinkedIn pages. |
| Gmail send (user's account) | Direct API (Google OAuth through 03) | PRD-03 chose Google's own APIs. Sending is a per-message action, not a sync. |
| Gmail replies (user's account) | Webhook (Gmail `users.watch` push) with a poll fallback | Replies must hold the sequence within minutes. Needs the restricted scope. |
| LinkedIn through Unipile (P2) | Direct API plus webhook | Unipile exposes send endpoints and new-message webhooks on the user's own session. |

**Step 0.5. Live API check.** `[ASSUMPTION - not yet run]`. Run these read-only calls with a team member's own test account before the SDD spec starts, and record what returned, what was refused and the date:

| Source | Exact read-only call | What to record |
|---|---|---|
| Gmail send scope | `GET https://oauth2.googleapis.com/tokeninfo?access_token={token}` for a token granted `https://www.googleapis.com/auth/gmail.send` | That `scope` lists `gmail.send`. Send nothing. |
| Gmail read (restricted) | `GET https://gmail.googleapis.com/gmail/v1/users/me/profile`, then `GET https://gmail.googleapis.com/gmail/v1/users/me/threads?maxResults=1&q=newer_than:1d` with `gmail.metadata` or `gmail.readonly` on a test project | Which scope the thread read needs; whether headers alone (`In-Reply-To`, `Auto-Submitted`) are enough to detect replies and out-of-office. |
| Gmail push | `POST https://gmail.googleapis.com/gmail/v1/users/me/watch` is a write; do not run it in the check. Instead read the Pub/Sub topic config in the test project. | Whether the test project can host the topic. |
| `[DATA PROVIDER]` | Once chosen: one people search with the flow 1 test criteria (role "Head of AI product", location "Dubai", limit 5), and one email verification on a team member's own work email | Fields returned, whether source and date come back per contact, credits used, and whether personal emails or phones are returned (they must be dropped). |
| Unipile (P2) | `GET https://{UNIPILE_DSN}/api/v1/accounts` with header `X-API-KEY: {key}` | Connected account list and status fields for the pause-on-sign-in rule. |
| Existing LinkedIn OAuth (not a Reach source) | `GET https://api.linkedin.com/v2/userinfo` (as in `lib/linkedin.ts:115`) | Confirm it returns only the signed-in user's own profile, so no one plans to use it for people search. |

**Data design**

There are no marts in this stack. "Target store" names the Reach store from [04-4f.md](04-4f.md). MCP exposure is "None" for every row, because the MCP connector is a system anti-objective ([../03-prd.md §10](../03-prd.md#10-objectives-and-anti-objectives)).

| Metric | Source field | Raw or pre-aggregated | Source grain | Target store | MCP exposure | Combines with |
|---|---|---|---|---|---|---|
| People found | recipient created by S3 | Raw | One row per person per campaign | Reach recipients | None | Approved |
| People approved | recipient status `approved` | Raw | Per person | Reach recipients | None | Found |
| People contacted | first message `sent_at` (Gmail send response ID) | Raw | Per message | Reach messages | None | Replies, bookings, opt-outs |
| Sends | every message `sent_at` | Raw | Per message | Reach messages | None | Spam complaints, daily cap |
| Replies | reply `received_at` (Gmail thread) | Raw | Per reply | Reach replies | None | Reply rate |
| Booked sessions | session with source `Reach` | Raw | Per session | `focuses` (`017:60`) | None | Cost per booked session; 01 `session_booked` |
| Opt-outs | do-not-contact entry with reason `opt_out` or `data_request` | Raw | Per person | Global do-not-contact list | None | People contacted |
| Spam complaints | do-not-contact entry with reason `spam_report` | Raw | Per person | Global do-not-contact list | None | Sends |
| Hard bounces | send failure or bounce reply | Raw | Per message | Reach messages | None | `[DATA PROVIDER]` quality |
| Reach charges | billing event | Raw | Per charge | Reach entitlement (billing) | None | Booked sessions |

### 6.2 Periods

Week boundary: ISO week, Monday to Sunday, time zone Asia/Dubai (GST, UTC+4). Month: calendar month in GST. A message counts on the GST date it was sent.

| Item | Kind | Per period rule |
|---|---|---|
| Message bodies, reply text, opt-out records, fit reasons, enrichment results | Not a metric; event-level data | None |
| People found, approved, contacted | Sum | Add the days |
| Sends | Sum | Add the days. The daily cap is checked per user per local day, not per period. |
| Replies, booked sessions, opt-outs, spam complaints, hard bounces | Sum | Add the days |
| Active campaigns | Level | Newest day in the period, never a sum of days |
| **Reply rate** | **Ratio** | Numerator: people whose first message was sent in the period and who replied (any class except `out_of_office`) within 21 days. Denominator: people whose first message was sent in the period. Sum the numerator and the denominator over the days of the period, then divide. Never average daily rates. |
| Booked sessions per 100 contacted (Metric That Matters) | Ratio | Same cohort rule as reply rate, with a booking within 30 days as the numerator. Sum both, then divide, times 100. |
| Opt-outs per 100 contacted | Ratio | Opt-outs from people first contacted in the period ÷ people first contacted in the period, sums first, times 100 |
| Spam complaints per 1,000 sends | Ratio | Complaints ÷ sends in the period, sums first, times 1,000 |
| Cost per booked session | Ratio | Sum of Reach charges ÷ sum of booked sessions in the period |

**Lag and unfinished periods.** Sends are known at once. Replies arrive within minutes by push, or within the poll interval. Bookings are known at once. A reply-rate cohort younger than 21 days, and a booking cohort younger than 30 days, shows as **provisional** at every cadence. Spam complaints are not readable from a personal Gmail account at any cadence; only "Report as spam" on the opt-out page is counted (README Open items).

## 7. UX

Clickable prototype: [05-prototype/index.html](05-prototype/index.html) (flows in [05-prototype/README.md](05-prototype/README.md)). The key surface is the **draft review**: that is where a person decides what goes out in their name.

Existing static screens on HaveTML: [Reach: campaign, people, messages](https://havetml.com/f/XXcwP5DNUf), [Reach dashboard + billing](https://havetml.com/f/uMBxJC2XHe), [Reach replies (mobile)](https://havetml.com/f/9DUrTWpv2w), [Opt-out page](https://havetml.com/f/75TgSm3gnb), [Send from Gmail + LinkedIn](https://havetml.com/f/sYVURbQCQ5).

## 8. Edge cases

| Case | Expected behaviour |
|---|---|
| The account is under 18, has no date of birth, or belongs to a school org | No Reach entry, no upsell, 403 on every Reach route (N4.1). |
| The user has no Reach add-on | The plan gate shows. No campaign can be created. |
| The search returns no one | An empty state suggests widening the location, seniority or industry. Nothing is charged. |
| A person is on the do-not-contact list | They never appear in results. If they opt out after approval, their pending messages are cancelled and their row shows "Opted out". |
| No verified work email is found | The person shows "No verified work email" and drops out. The user may swap in the next person. |
| The model fails while drafting | An empty, editable draft with the ask filled in. The user can write it themselves. |
| The user edits a message after approving it | The approval is cleared, and the message waits for a new approval. |
| The daily cap of 40 is reached | Further approved messages are scheduled for the next working day. A banner says so. |
| Gmail disconnects or the token expires mid-campaign | All sending pauses at once. Scheduled messages wait. A banner asks the user to reconnect. Nothing is lost or sent twice after reconnecting. |
| An out-of-office reply arrives | The sequence pauses until the return date (or 7 days if none), then resumes. |
| A reply says both "no" and "please remove me" | Classed `opt_out`. The person goes on the global list at once. |
| The classifier is unsure | Shown as `unclear`. The sequence stays held until the user picks a class. |
| A referral names someone | The new person joins the list as `found` and needs approval and enrichment like anyone else. Their email is never taken from the reply. |
| A campaign gets 2 spam complaints | It auto-pauses. The user sees why. Staff review it (S16). |
| A prospect books, then the user is unavailable | Normal reschedule rules from 01 apply. |
| A recipient asks where their data came from | The opt-out page shows the source and the date, and offers deletion. |
| The restricted Gmail read scope is not approved yet | Replies land only in the user's own inbox. The user marks "They replied", which stops the sequence `[ASSUMPTION - fallback to confirm]`. |
| The legal review is not signed off | The release flag stays off. No user can open Reach in production. |

## 9. Metric That Matters and eval

### 9.1 Metric That Matters

**Booked sessions per 100 people contacted.** People whose first Reach message was sent in the period, and who booked a session through Reach within 30 days, per 100 people contacted (Ratio, §6.2).

| Gate | Threshold | When measured |
|---|---|---|
| Invited beta (phase 2) | **8 or more** `[ASSUMPTION - PRD-04 hypothesis; reset after the first 30 users]` | Monthly, cohorts older than 30 days |
| Guardrail: opt-outs | **Under 3** per 100 contacted | Weekly |
| Guardrail: spam complaints | **Under 1** per 1,000 sends | Weekly |
| Guardrail: value | **2 or more** booked sessions per paying Reach user per month | Monthly |
| Stop rule | If opt-outs reach 3 per 100, or complaints reach 1 per 1,000, in any week, pause new campaigns for all users and review drafts and targeting `[ASSUMPTION - stop rule proposed here; the user must confirm]` | Weekly |

Reply rate (§6.2) is a supporting number on the dashboard, not the gate.

### 9.2 Supporting goals

| Goal | Metric | Target |
|---|---|---|
| Drafts are usable | Share of drafts approved with light or no edits | 70% `[ASSUMPTION - set from the golden set result]` |
| People reply | Reply rate | 25% `[ASSUMPTION - no baseline; set after the first 30 users]` |
| Data is clean | Hard bounces per 100 sends | Under 2 `[ASSUMPTION - provider dependent]` |

### 9.3 Events

From PRD-04, each logged with `role`, `source = Reach` and `platform` (system N6): `reach_campaign_created`, `people_found`, `person_approved`, `person_skipped`, `email_enriched`, `message_approved`, `message_sent` (with channel), `followup_sent`, `reply_received` (with class), `opt_out`, `spam_complaint`, `reach_booking`, `campaign_paused`.

### 9.4 Eval per `[A]` step

Both sets are new and owned by 04. Every set has EN and AR cases (system N5). No umbrella set applies directly; `gs-request-note-v1` (01, C4) is the closest analogue and its "no misstated background" rule is reused.

| Step | Golden set | Contents | Gate |
|---|---|---|---|
| S6 Draft first message + follow-ups | `gs-reach-draft-v1` | 30 sender–recipient cases (15 EN, 15 AR): 10 mentorshape members with rich profiles, 10 provider records with 3+ public facts, 5 thin records (role and company only), 5 with a shared university. Each has a reviewer-written reference message. | **100%** of facts trace to an input field (zero invented facts). **100%** state who, why and the exact ask in minutes. **0** links, emails or phone numbers in bodies. **100%** in the requested language. **≥ 80%** rated "I would send this with light or no edits" by 2 reviewers. **≥ 90%** of follow-ups add something new. |
| S11 Classify reply + draft answer | `gs-reach-reply-class-v1` | 120 real-style replies (60 EN, 60 AR, including 15 mixed Arabic–English), labelled by 2 reviewers: 20 yes, 15 later, 20 no, 15 referral, 15 out-of-office, 20 opt-out, 15 ambiguous. | **Opt-out recall = 100%** (no follow-up may ever go to someone who asked to stop). Out-of-office recall **≥ 95%**. Overall accuracy **≥ 90%** with `unclear` counted as correct only for the ambiguous cases. `evidence_quote` is a substring of the reply in **100%**. Draft answers rated usable **≥ 80%**. |

## 10. Objectives and anti-objectives

**This milestone IS**

- Email-only Reach (F1–F10, F13) for invited, paying adults, after the core loop (01) launches.
- Then the dashboard and billing (F11, F12).
- Approval of every person and every message, sending from the user's own Gmail, low caps, and one global do-not-contact list, as launch blockers.
- A legal review (UAE data protection law, GDPR for EU contacts, anti-spam rules per sending country, a legitimate-interest assessment) signed off **before** build starts.

**This milestone is deliberately NOT**

| Not building | Why |
|---|---|
| Reach for anyone under 18, or inside a school (ICP 1b) programme | Safeguarding (system N4). A minor must never send cold outreach or be a Reach target. Guardian consent does not change this. |
| Launching, or starting the build, before the legal review is signed off | Contacting strangers' work emails falls under the UAE data protection law, GDPR for EU contacts and anti-spam rules. Without a signed review, one campaign can create legal exposure for the company and the user. |
| Bulk sending, purchased lists, or raising the caps on request | Volume is what turns outreach into spam and gets accounts restricted. Reach is priced on booked sessions, not sends (PRD-04 risks). |
| Sending anything without the user's approval, including follow-ups and reply answers | Every message goes out in the user's name. Approval-first is the product's answer to "It'll look spammy" (ICP 5 objections). |
| Scraping LinkedIn, or reusing `lib/apify.ts` / `lib/firecrawl.ts` for people search | LinkedIn's terms forbid it, and PRD-04 lists it as a non-goal. Data must come from members, licensed providers and the public web. |
| Personal emails or phone numbers | Work contact is the narrowest basis for B2B outreach under a legitimate-interest assessment. |
| A mentorshape sending domain | Open decision (README Open items). Until decided, messages go only from the user's own mailbox, so the user's own reputation and Sent folder hold the record. |
| LinkedIn sending (F14, F15) in this milestone | P2. LinkedIn access runs on the user's session, not an official API, and accounts can be restricted. It waits for the legal and LinkedIn terms review, and for the decision between assisted and manual sending. |
| Outlook and IMAP sending | PRD-04 names Gmail only for P0. Flows doc 153 mentions Outlook; adding it doubles the connector work before Reach is proven. |
| AI choosing who to contact, or when, or how often | Rule 5: ranking, caps and scheduling are code, so they can be audited and capped. The model only drafts and sorts. |
| Reach as an open people directory or contact database | Data is fetched per campaign for approved people only. A searchable database of strangers is the anti-persona's product, and a data protection risk. |
