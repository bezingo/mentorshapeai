# 03 · PRD: 01-core-loop (Core loop MVP)

> Sub-feature 01 of the [mentorshape umbrella](../03-prd.md). Source: HaveTML [PRD-01 · Core loop MVP](https://havetml.com/f/xGfnAp9W65) (19 Oct 2026), which covers the 46-flow launch slice in [Flows & Features](https://havetml.com/f/cDa8F9TBuq) section 17.
> Requirement IDs are renumbered `F1…F34`. The "Was" column keeps the PRD-01 ID. Numbers in the "Flows" column are Flows & Features flow numbers; "proto" numbers are the prototype flows in [05-prototype/README.md](05-prototype/README.md#flows).

## 1. Summary

The core loop is the smallest product where a mentee finds a mentor, meets them, keeps the advice and comes back. A person claims a handle, publishes a OneLink, gets a request or a booking, meets, gets AI notes that both people confirm, works the steps, and keeps a weekly streak. Phase 0 runs the whole loop with free offers only; paid checkout and payouts are specified here but sit behind a flag.

## 2. Goals

- New users publish a OneLink within 7 days of signing up.
- Mentees have a booked or accepted session within 14 days.
- Notes are confirmed by both people within 24 hours of a session.
- Mentees keep an active weekly streak in week 4.
- Mentors hold 2 or more sessions in their first month.
- In Phase 0, two complete loops run between team members (the exit rule in the release plan).

Targets are in §9.2.

## 4. Users

See [../01-icp.md](../01-icp.md). This slice serves the demand side and the supply side.

| Reader in the prototype | Side | What they need from this slice |
|---|---|---|
| Omar Al Hashimi, BBA 2027, Dunes University | Mentee | A sharp goal, the right person, a booking in his own time zone, notes he does not have to write, steps he will actually do |
| Sara Haddad, senior PM in London | Paid mentor (free intro in Phase 0) | One link with clear offers, bookings without back-and-forth, one-tap note confirmation |
| Hamad Al Mansoori, product lead, Dunes alumnus 2016 | Volunteer mentor, Arabic-first | A bounded ask, a fit summary in Arabic, notes in Arabic |
| Dev Raman, 23, builds AI workflows | Reverse mentor | A page that shows what he teaches upward, and a way to be found |

## 5. Requirements

Priority: P0 = launch blocker, P1 = launch if ready, P2 = after launch. Phase 0 scope is every P0 with free offers only. F14 and F15 are P0 for the public launch and stay behind the `paid_offers` flag until the payment provider is chosen.

### 5.1 Functional

| ID | Was | Requirement | Flows | P | Acceptance | Code today |
|---|---|---|---|---|---|---|
| F1 | A1 | A person MUST be able to sign up with an email magic link, Google or Apple. A handle claimed on the landing page MUST carry through to the account. | 11, 26 (proto 1) | P0 | A new user lands on the role choice with their handle reserved. A taken handle shows suggestions. | Partial: email and Google (`app/(auth)/sign-up/page.tsx:37`, `:61`); no magic link or Apple (`lib/auth.ts:52`); handle save `app/api/profile/handle/route.ts:7` |
| F2 | A2 | A person MUST choose a role: mentor, mentee, both or reverse mentor. | 18 (proto 1, 2, 11) | P0 | The role sets the OneLink mode and the home layout. It can be changed in settings. | Partial: enum lacks reverse mentor (`024:10`); UI offers mentee, mentor, org_admin (`components/onboarding/role-selection-step.tsx:28`) |
| F3 | A3 | A visitor MUST be able to book or buy as a guest, then claim the account from email. | 13 (proto 16) | P0 | A guest booking appears in the account after claiming. | Missing: booking requires a collab (`app/api/collaborations/[id]/focuses/route.ts:165`) |
| F4 | A4 | Mentee onboarding MUST include the AI goal sharpener. | 21, 97 (proto 1, 19) | P0 | The goal has an outcome, a date and 3 to 5 milestones, each editable. The output carries the AI badge. | Built with gaps: `lib/ai/goal-shaper.ts:131`, `app/api/ai/goal-shaper/route.ts:25`; 30 or 60 days only, 3 to 7 milestones, no goal date (`001:72`) |
| F5 | A5 | Mentor onboarding MUST cover topics, who you help, a first offer (free allowed) and availability. | 20 (proto 2) | P0 | A mentor can publish without payouts set up when every offer is free. | Built: `app/mentor/onboarding/page.tsx:16`, `app/api/mentor/onboarding/complete/route.ts:15` |
| F6 | A6 | Home SHOULD show a first-time setup checklist. | 25 (proto 1, 2) | P1 | The checklist is dismissible. Every home widget has an empty state. | Missing: home is a feature hub (`app/dashboard/page.tsx:7`) |
| F7 | B1 | The OneLink MUST show photo, cover by role, headline, bio, tags, languages and an availability dot. | 27 (proto 1, 2) | P0 | Renders on mobile and web as designed (Main, OneLinkMobile). | Partial: fixed sections by `*_public` flags (`app/m/[handle]/page.tsx:127`) |
| F8 | B2 | The OneLink MUST support page mode: mentor, mentee or both. | 28 (proto 1, 11) | P0 | A mentee page shows goals and an "Offer to mentor" button. | Partial: `page_mode` (`027:11`) is read by `app/m/[handle]/page.tsx` |
| F9 | B3 | The owner MUST be able to add blocks (link, social, offer, resource, goal) and reorder, hide and feature them. | 29, 30 (proto 2) | P0 | Reorder by drag, with buttons as the keyboard path. Hidden blocks never render publicly. | Missing: `onelink_blocks` unused (`027:39`); no `link` or `resource` type (`027:27`) |
| F10 | B4 | The owner MUST be able to share by copy link, share sheet, QR and an auto share image. | 34 (proto 2) | P0 | The share image renders name, headline and the Ascent mark. The QR is drawn without a third-party call. | Partial: `app/api/onelink/share/route.ts:10`; QR from `api.qrserver.com` (`components/onelink/share-button.tsx:111`); no share image |
| F11 | B5 | Every goal and profile field SHOULD have its own visibility. | 27, 86 (proto 1) | P1 | A hidden goal or field disappears from the public page. | Partial: section flags (`006:6-9`), `goals.is_public` (`020:44`), `goals_public` (`027:11`) |
| F12 | C1 | A mentor MUST be able to create a session offer: lengths with a price each, buffer, notice, intake questions, recording default. | 38 (proto 2, 5) | P0 | Free works in Phase 0. Paid works when the flag is on. | Partial: free only (`components/mentor/offers/OfferModal.tsx:31`); lengths 30 and 60 only (`lib/validations/focus.ts:25`) |
| F13 | C2 | A mentor MUST be able to offer a resource: file or link, free (optional email capture) or paid. | 40 (proto 12) | P0 | The buyer receives the delivery email and finds the resource in their library. | Missing: type `digital_product` exists (`001:154`) but the public route filters to free collabs (`app/api/public/mentor/[handle]/route.ts:84`) |
| F14 | C3 | Checkout MUST support guest or signed in; card, Apple Pay, Google Pay; AED by default; refund terms shown. Behind the `paid_offers` flag. | 43 (proto 12) | P0 (flagged) | A VAT invoice is emailed. With the flag off, no paid price or checkout is reachable. | Missing: Stripe dependency only; `transactions` unused (`001:245`) |
| F15 | C4 | Payout setup MUST include identity checks. Behind the `paid_offers` flag. | 46 (proto 12) | P0 (flagged) | Required only before the first paid offer goes live. | Missing |
| F16 | C5 | A mentor SHOULD be able to offer a cycle (1, 3 or 6 months). | 39, 44 (proto 3, 12) | P1 | Free cycles work in Phase 0. Paid cycle billing can slip to the first update if checkout is late. | Missing: no cycle type (`001:154`) |
| F17 | D1 | Discover MUST offer search and filters. | 50, 51 (proto 3, 11, 18) | P0 | Filters: type, free or price, available this week, language. No results shows a way out. | Missing: no Discover page |
| F18 | D2 | Discover MUST show AI matches with reasons. | 52, 98 (proto 3) | P0 | Each match shows 1 to 3 reasons from goal and profile. "Not relevant" feedback is stored. | Partial: SQL ranking for programmes only (`026:96`), reason codes (`026:159-169`) |
| F19 | D3 | A mentee MUST be able to request a cycle with an AI-drafted note. | 59, 99 (proto 3, 4, 19) | P0 | The mentee can edit or clear the note before sending. The receiver sees an AI fit summary in the inbox, in the receiver's language. | Missing: `request_message` column (`017:11`), route `app/api/collaborations/route.ts:152`; request email never sent (`lib/email/send.ts:247`) |
| F20 | D4 | The requests inbox MUST support accept, decline (with suggested alternatives) and counter. | 62–65 (proto 4, 13) | P0 (counter P1) | Requests are nudged at 48 hours and expire after 7 days. The requester then sees alternatives. | Partial: inbox `app/dashboard/collaborations/page.tsx:294`, accept `app/api/collaborations/[id]/route.ts:143`; expiry uses the cycle deadline and never runs (`028:293`) |
| F21 | E1 | A mentor MUST be able to connect a calendar and set availability rules. | 69, 70, 181, 182 (proto 2) | P0 | Only free slots are offered. Details in 03-connected-accounts. | Partial: `015:59`, `015:83`, slots `app/api/mentor/availability/slots/route.ts:38`; read-only Google scopes (`lib/google/calendar-client.ts:19`) |
| F22 | E2 | A visitor MUST be able to book a session in their own time zone. | 71, 73 (proto 5, 16) | P0 | Slots show in the visitor's time zone with the mentor's local time beside them. Invites with a Meet link go to both people. | Partial: `app/api/collaborations/[id]/focuses/route.ts:165`; time zone ignored (`:359`); Meet TODO (`:468`) |
| F23 | E3 | Either person MUST be able to reschedule or cancel within the policy, with an automatic refund when due. | 74, 45 (proto 5) | P0 | The policy is shown before booking. Both calendars update. | Partial: cancel `app/api/focuses/[id]/route.ts:279`, reschedule `:303`; notify TODO `:434`; no policy |
| F24 | E4 | A session MUST record only with consent from everyone. A typed-notes path MUST always exist. | 77, 78, 191, 192 (proto 6, 7) | P0 | Anyone can decline or stop recording. Notes still work without a recording. | Partial: `app/api/focuses/[id]/consent/route.ts:87`, `029:166`; `components/consent/ConsentGate.tsx` not mounted |
| F25 | E5 | No-show handling SHOULD exist. | 80 (proto 17) | P1 | Wait 10 minutes, mark the no-show, apply the policy, apply the streak rule. | Partial: status `no_show` exists (`lib/validations/focus.ts:12`); no action |
| F26 | F1 | AI notes MUST give a summary, decisions, steps with owners, open questions and the linked goal. | 81, 100 (proto 6, 7, 15) | P0 | Ready within 5 minutes of the call ending. Carries the AI badge. In each reader's language. | Partial: `lib/ai/transcript-summarizer.ts:349`, `lib/ai/notes-summarizer.ts:321`; not triggered (`app/api/webhooks/zoom/route.ts:125`, `:213`) |
| F27 | F2 | Both people MUST review and confirm the notes. Confirmed steps MUST go to the plan. | 82, 88 (proto 6, 14) | P0 | Either side can edit. Confirming creates the steps. Notes count as confirmed after 72 hours unless edited. | Partial: edit `app/api/focuses/[id]/summary/route.ts:143`; steps created without a confirm (`app/api/focuses/[id]/recap/route.ts:118`) |
| F28 | F3 | Both people MUST give two-way session feedback. | 83 (proto 8) | P0 | Usefulness and honesty, private. Required from both before the next session in a cycle is planned. | Partial: API `app/api/focuses/[id]/grade/route.ts:133`; booking does not check it |
| F29 | F4 | Each collab MUST have a goals and cycle space: week tracker, notes, plan, files, thread. | 85, 87–89 (proto 4, 6, 8) | P0 | Matches the Cycle and PlanWeb screens. | Partial: `app/dashboard/mentee/goals/[goalId]/page.tsx:18`, `app/dashboard/collaborations/[id]/page.tsx:506` |
| F30 | F5 | The product MUST keep a weekly streak by role. | 106, 107 (proto 9, 14) | P0 | Mentee: one step or one session a week. Mentor: every booked session attended and notes confirmed within 24 hours. | Missing |
| F31 | F6 | Home MUST work on web and mobile. | 113, 114 (proto 1, 9) | P0 | The next session, requests, goal and latest notes are visible without scrolling on mobile. | Partial: feature hub (`app/dashboard/page.tsx:7`) |
| F32 | F7 | A daily or weekly digest email SHOULD exist. | 49, 104 (proto 10) | P1 | Lists steps due, the next session and unanswered requests, per the user's setting and language. | Partial: daily cron for all (`app/api/cron/digest/route.ts:18`), English template (`lib/email/templates.ts:89`) |
| F33 | new | Every analytics event in the PRD-01 list MUST be logged with role, source and platform. Implied by PRD-01 "Analytics events (minimum)". | none (proto: event log panel in every flow) | P0 | `signup_completed`, `role_selected`, `onelink_published`, `onelink_shared`, `offer_created`, `match_viewed`, `request_sent`, `request_accepted`, `session_booked`, `session_held`, `recording_consented`, `notes_ready`, `notes_confirmed`, `feedback_submitted`, `step_completed`, `streak_week_kept`, `checkout_completed`, `payout_enabled` each appear once per prototype step that causes them. | Partial: `onelink_events` only (`027:89`, `app/api/onelink/event/route.ts:5`) |
| F34 | new | Before each session, both people SHOULD get an AI pre-session brief: goal status, open steps and a suggested agenda. Implied by the macro step D2 and the plan v0.3 loop; Flows & Features tags it V2. | 76, 102 (proto 6) | P2 | The brief shows on the session page. It never reveals the other person's private feedback. | Partial: `lib/ai/focus-planner.ts:512`, `app/api/focuses/[id]/agenda/generate/route.ts:10`; mentee-only, never triggered |

### 5.2 Non-functional

The system rules apply in full: N1 privacy boundary, N2 recording consent, N3 no training on notes, N4 minor safety, N5 language, N6 analytics, N7 idempotent jobs, N8 retention, N9 public routes, N10 mobile first. See [../03-prd.md §5.2](../03-prd.md#52-non-functional-system-apply-to-every-sub-feature).

Slice-specific:

| ID | Requirement | Acceptance |
|---|---|---|
| N1.1 | AI notes MUST be ready within 5 minutes of the session ending. | In Phase 0, at least 95% of sessions have notes within 5 minutes. `[ASSUMPTION - 95% is a starting bar; reset after the first 20 sessions]` |
| N1.2 | Every `[A]` output MUST carry the AI badge and the blush fill, and MUST be editable before it is used. | No AI text is sent, saved to the plan or shown publicly without a human action, except auto-confirm after 72 hours (F27). |
| N1.3 | A model failure or timeout MUST NOT block any step of the loop. | Goal: manual entry. Request: empty note and template fit points. Brief: skipped. Notes: "still being written", typed notes editable, background retry. |
| N1.4 | Times MUST be stored in UTC and shown in the viewer's time zone. | A booking made from Dubai for a London mentor shows the same instant to both. Slots across a daylight-saving change are correct. |
| N1.5 | A guest claim link MUST be single-use and expire. | The link works once and expires after 7 days. `[ASSUMPTION - 7 days matches the request expiry; confirm in Phase 0]` A claimed booking cannot be claimed again. |
| N1.6 | With `paid_offers` off, no paid price, checkout or payout screen MUST be reachable by a visitor. | A paid offer link shows "Paid offers coming soon" and no payment form. |
| N1.7 | The request expiry, auto-confirm and streak jobs MUST be idempotent (N7). | Running each job twice sends one nudge, writes one expiry, one auto-confirm and one streak row per person per week. |
| N1.8 | Private two-way feedback MUST NOT reach the other person, directly or through an AI output. | The brief and the notes never quote or paraphrase the other person's grade. A golden-set check covers it. |

### 5.3 Dependencies and config

| Item | Use in this slice | Status |
|---|---|---|
| Better Auth (`lib/auth.ts:52`) | Email, Google; magic link and Apple to add | In use |
| OpenAI `gpt-4o-mini` (`OPENAI_API_KEY`) | R4, R13, R20, R25 | In use |
| Resend (`RESEND_API_KEY`, `EMAIL_FROM`) | Magic link, request, nudge, expiry, booking, claim, notes ready, digest | In use |
| Google Calendar and Meet | Busy times, events, Meet links | Read-only today. Write scopes come from 03-connected-accounts. |
| Vercel crons (`CRON_SECRET`) | Digest, reminders, expiry, auto-confirm, streak at risk | Digest only today (`vercel.json`) |
| Feature flag `paid_offers` | Hides paid prices, checkout and payouts | `[ENHANCEMENT - F14]` No flag system found in code. |
| Payment provider | Checkout, payouts, refunds, VAT invoices | Undecided (`[PAYMENT PROVIDER]`, `[FEE]` in PRD-01). Open item. |
| 02-org-pilot | Match reasons (macro C2, `gs-match-reasons-v1`), affiliation badge | Upstream |
| 05-arabic-rtl | Arabic UI and RTL for every surface here | Upstream |

## 6. Data

See [04-4f.md §File](04-4f.md#file-where-data-is-saved).

### 6.1 Connector checks

Not a data source. This slice lands no external data. Google Calendar data arrives through 03-connected-accounts, which carries its own §6.1.

## 7. UX

Clickable prototype: [05-prototype/index.html](05-prototype/index.html). Flows: [05-prototype/README.md](05-prototype/README.md#flows).

The key surface is the **session page** (`app/focuses/[id]/page.tsx:111`): consent or typed notes, then AI notes, confirm, steps and feedback. That is where the loop closes or breaks.

Existing static screens on HaveTML this slice follows: [Mentee onboarding + AI goal sharpener](https://havetml.com/f/3FJ8hp2sce), [OneLink editor · web](https://havetml.com/f/mahACWyzMA), [Share your OneLink](https://havetml.com/f/aGm2V7H7xz), [Discover mentors](https://havetml.com/f/HsbkaCNXTB), [Apply for a cycle](https://havetml.com/f/gGR3kfvs8a), [Requests inbox](https://havetml.com/f/QJFMdUwwhf), [Book a session](https://havetml.com/f/6u3kgjzdtm), [Call room + consent](https://havetml.com/f/npBuaRGWyc), [Review AI notes + feedback](https://havetml.com/f/H7GCyc58En), [Cycle space + AI call notes](https://havetml.com/f/NetwtU3g2Z), [Streaks](https://havetml.com/f/r9tqnNEhzC), [Streak at risk](https://havetml.com/f/UnXDPATCjM), [Checkout (guest)](https://havetml.com/f/yffhyEzcGf).

## 8. Edge cases

| Case | Expected behaviour |
|---|---|
| A request gets no answer | Nudge to the receiver at 48 hours. At 7 days it expires. The requester sees "Mariam did not reply in time" and 2 to 3 alternatives with reasons. (proto 13) |
| A mentor never confirms the notes | After 72 hours with no edit, the notes count as confirmed and the steps go to the plan. The mentor's streak for that week is not kept. (proto 14) |
| One person edits the notes after the other confirmed | The other person is asked to confirm again, and the 72-hour clock restarts from the edit. `[ASSUMPTION - validate with Phase 0 pairs that this does not stall confirmation]` |
| The model is down or times out during the notes | The session counts as held. Typed notes stay editable. The notes retry in the background, and both people see "Notes are still being written". (proto 15) |
| The model is down during goal sharpening or request drafting | Goal: write it by hand, sharpen later. Request: an empty, editable note; the mentor gets template fit points. (proto 19) |
| An AI step returns text in the wrong language | Retry once with the language restated. If it fails again, show the fallback for that step. |
| An AI step returns a step or decision with no source in the transcript or notes | Code drops it before anyone sees it (R25 post-check). |
| One person declines recording | No recording. Both get the typed-notes path. The session goes ahead. (proto 7) |
| Someone stops recording mid-session | Recording stops at once. The notes use the recording up to the stop plus the typed notes. `[ASSUMPTION - confirm with the privacy policy owner before Phase 1]` |
| A participant is under 18 | Recording is off. Notes are typed. Guardian consent comes first (N4). |
| A guest books, then signs up with the same email | The claim link attaches the booking to the new account. (proto 16) |
| A guest's email already has an account | The claim email asks them to sign in instead. The booking attaches on sign-in. |
| The visitor's time zone is unknown | Use the browser time zone. If that is missing, use the profile time zone and show it beside every time. |
| A slot is taken while the visitor is booking | "Someone just booked this time" and the next free slots. |
| The mentor does not join | After 10 minutes the mentee can mark a no-show. The policy applies. The mentor's week is not kept. The mentee's streak is not hurt. (proto 17) |
| One person never gives feedback | The next session in that collab stays blocked. The other person sees who is missing. Reminders go at 24 and 72 hours. `[ASSUMPTION - reminder timing; set in Phase 0]` |
| Discover finds nobody for the filters | An empty state names the filter that removes the most people and offers to clear it. (proto 18) |
| A mentee sends a second request to the same mentor while one is pending | Blocked with "You already asked Hamad. They have until Thursday to reply." |
| The handle is taken | Suggestions appear (for example `omar-h`, `omar27`). |
| A paid offer link is shared while `paid_offers` is off | "Paid offers coming soon" and the mentor's free offers. No payment form. (proto 12) |
| The same person is mentor and mentee | Role `both`, page mode `both`. The streak is computed per role, and the stricter state shows on home. |
| New user with nothing yet | Every home widget has an empty state with one next action. (proto 1) |

## 9. Metric That Matters and eval

### 9.1 Metric That Matters

**Loop completion rate** (same definition as the [system metric](../03-prd.md#91-metric-that-matters)): the share of new collabs that, within 30 days, hold **at least two sessions** where **both people confirmed the notes** and **both gave feedback**. This slice owns every step of that loop, so the system metric is this slice's metric.

| Gate | Threshold | When |
|---|---|---|
| Phase 0 · Internal | **2 complete loops** between team members, free offers only | End of Phase 0 |
| Phase 1 · Closed beta | **≥ 40%** of new collabs `[ASSUMPTION - starting hypothesis; reset after 4 weeks of beta data]` | Weekly for 4 weeks |
| Stop rule | Under 30% of pairs have met even once by week 3: stop building and work with the people | Week 3 |

Operational gates (acceptance assertions for the spec):

| Gate | Threshold |
|---|---|
| Notes ready within 5 minutes of session end (N1.1) | ≥ 95% of sessions |
| Notes confirmed by both within 24 hours | ≥ 70% of sessions |
| Model failure that blocked a loop step (N1.3) | 0 |
| Events logged per prototype flow step (F33) | 100% of listed events |

### 9.2 Supporting goals (from PRD-01; hypotheses for the closed beta)

| Goal | Metric | Target |
|---|---|---|
| People get set up fast | New users who publish a OneLink within 7 days | 60% |
| The first conversation happens | Mentees with a booked or accepted session within 14 days | 40% |
| Advice turns into action | Sessions with notes confirmed by both within 24 hours | 70% |
| People come back | Mentees with an active weekly streak in week 4 | 35% |
| Mentors keep helping | Mentors with 2+ sessions in their first month | 50% |

### 9.3 Eval per `[A]` step

Every golden set has English and Arabic cases (N5). Reviewers are two people from the team plus one mentor.

| Step | Golden set | What is in it | Gate |
|---|---|---|---|
| R4 Goal sharpener (B4) | `gs-goal-sharpener-v1` | 40 vague goals (20 EN, 20 AR) with reviewer-approved outcomes | ≥ 90% have an outcome, a date and 3 to 5 milestones; ≥ 85% rated "faithful to what I said" by 2 reviewers; 100% in the reader's language |
| R13 Request note and fit summary (C4) | `gs-request-note-v1` | 25 goal + mentor + offer triples, including 5 mixed-language pairs and 5 weak fits | ≥ 80% sent with light or no edits in a reviewer test; 0 notes that misstate the mentor's background; weak fits are named as weak in ≥ 80% |
| R20 Pre-session brief (D2) | `gs-session-brief-v1` | 20 collabs with goals, open steps and last feedback, including 5 with low grades | ≥ 80% rated "I would use this" by the mentor reviewer; 0 briefs that reveal the other person's grade (N1.8) |
| R25 AI notes (E1) | `gs-session-notes-v1` | 20 transcripts and 20 typed-note sets with hand-written reference notes | Step recall ≥ 0.85; owner accuracy ≥ 0.90; invented decisions or steps ≤ 2%; open questions present when the reference has them ≥ 80% |
| C2 Match reasons (owned by 02, shown here) | `gs-match-reasons-v1` | Owned by [02-org-pilot](../02-org-pilot/03-prd.md) | Per 02 |

## 10. Objectives and anti-objectives

**This milestone IS**

- The whole loop end to end: handle, OneLink, find, request or book, meet, AI notes, both confirm, steps, two-way feedback, streak.
- Free offers in Phase 0. Paid checkout and payouts specified and built behind a flag.
- Every AI output modest, badged, editable and in the reader's language.
- A typed-notes path that always works, so the loop never depends on a recording or a model.

**This milestone is deliberately NOT**

| Not building | Why |
|---|---|
| A ranked marketplace with star ratings or a public leaderboard | Discover shows matches, not a storefront. Stars invite the catalogue-maximiser anti-persona, and we will not beat ADPList's free catalogue. |
| Paid offers switched on in Phase 0 | The payment provider and fee are undecided, and the UAE payments licence is a known risk. Free offers prove the loop first. |
| Sending a request note without the mentee pressing Send | The note is the mentee's own message. Auto-send would put words in their mouth and break trust with mentors. |
| AI that gives advice a person did not give | The design rule is "AI stays modest". Notes summarise what was said; they never add guidance. |
| Showing model ratings of a session (sentiment, effectiveness) to anyone | A model grading a human conversation would undercut the private two-way feedback and the privacy boundary. |
| Group sessions, events and AMAs | The 1:1 loop is unproven. Groups double the scheduling and notes surface. |
| Native iOS and Android apps | A PWA covers mobile for Phase 0 and the beta. |
| Reverse swap offers (a trade with no money) | Flows & Features tags them V2, and keeping swaps fair is an open decision. Reverse mentors offer free sessions in this slice. |
| Discount codes, session packs and cycle pause | V2 in Flows & Features. Not needed to prove the loop. |
| OneLink analytics dashboards, custom domains, appearance themes | V2 or Later. Basic events are logged (F33) without a dashboard. |
| Streak freeze, badges on the OneLink, celebrations | V2. The weekly streak alone tests whether people come back. |
| "Ask your notes" and AI nudges | V2. They need a body of confirmed notes first. |
