# 03 · PRD: mentorshape (system)

> This is the system PRD for the umbrella. Each sub-feature has its own PRD with its functional requirements (F-IDs) and edge cases. This file holds the system goals, the cross-cutting non-functional requirements (N-IDs), the system metric (§9) and the system anti-objectives (§10).
>
> It supersedes the HaveTML drafts [PRD-01](https://havetml.com/f/xGfnAp9W65) to [PRD-05](https://havetml.com/f/DSyUp6U6Jn) (19 Oct 2026) as the source for engineering. Requirement IDs were renumbered to `F1…Fn` per sub-feature. Each sub-feature PRD keeps a "Was" column with the old ID.

## 1. Summary

mentorshape is one loop for mentors and mentees: claim a handle, publish a OneLink, get a booking or request, meet, get AI notes, act on the steps, and keep a weekly streak. A UAE university buys it for one cohort. It verifies its students and alumni, approves AI-suggested pairs and receives a term report that shows the pairs actually met and followed through.

## 2. Goals

- A university goes from a CSV to verified, paired students in under two weeks.
- A paired mentee has a first session within 14 days.
- Advice turns into confirmed steps within 24 hours of a session.
- Pairs come back: a second session, and an active weekly streak in week 4.
- The careers office gets a term report it would send to leadership without editing.
- Arabic-first students can use every surface in Arabic.

## 3. Sub-features

Numbered in user-journey order. Each has its own PRD.

| # | Sub-feature | Was | Scope in one line | Release phase |
|---|---|---|---|---|
| 01 | [Core loop](01-core-loop/03-prd.md) | PRD-01 | Get in, OneLink, offers, find, meet, follow through | 0 · Internal (free offers only), then 1 |
| 02 | [University and org pilot](02-org-pilot/03-prd.md) | PRD-02 | Workspace, verify, badge, programmes, matching, dashboard, term report | 1 · Closed beta |
| 03 | [Connected accounts and Meet notetaker](03-connected-accounts/03-prd.md) | PRD-03 | Google Calendar, Meet links, LinkedIn import, consent-based notetaker | 0–1 |
| 04 | [mentorshape Reach](04-reach/03-prd.md) | PRD-04 | Approval-first outreach from the user's own account (paid) | 2 · After launch |
| 05 | [Arabic and right to left](05-arabic-rtl/03-prd.md) | PRD-05 | EN/AR on every surface, RTL, AI output in the user's language | 1 · Required for the beta |

## 4. Users

See [01-icp.md](01-icp.md). Prototype readers: **Mentee**, **Mentor**, **Reverse mentor**, **Org admin**.

## 5. Requirements

### 5.1 Functional

Functional requirements live in each sub-feature PRD as `F1…Fn`. Cross-references use the form `01·F26`, meaning sub-feature 01, requirement F26.

### 5.2 Non-functional (system, apply to every sub-feature)

| ID | Requirement | Acceptance |
|---|---|---|
| N1 | **Privacy boundary.** An org MUST NOT read any member's notes, transcripts, recordings, messages or individual feedback unless that member shares them. | Every org-facing query reads counts or member-shared fields only. An RLS test proves an org admin gets zero rows from `focus_notes`, `focus_summaries` and `focus_grades` for a member who has not shared them. |
| N2 | **Recording consent.** Recording is off by default. It needs consent from everyone in the session, and anyone can stop it. Recording is never allowed if any participant is under 18. | `check_recording_eligibility` (`029:166`) gates every recording start. Zoom stays `auto_recording: 'none'` unless all consents are `granted`. |
| N3 | **Notes are never used to train models.** | Provider calls set no-training options where available. No notes are exported to any training pipeline. Stated in the privacy policy. |
| N4 | **Minor safety.** Age gate at sign-up. An under-18 account needs guardian consent before any collaboration, session or AI advisor. There is no Reach and no public OneLink for minors. | A minor with `guardian_consents.status != approved` gets 403 on collaboration, session and advisor routes. Today a missing date of birth counts as adult (`029:153-154`) and `is_minor` flips about four days early (`024:138`). `[ASSUMPTION - how to treat a missing date of birth is open item for the user; recommendation: treat as minor until provided]` |
| N5 | **Language.** Every user-facing surface, email and `[A]` output MUST work in English and Arabic, with correct direction. | See 05-arabic-rtl. The server renders `lang` and `dir` from `profiles.language`. |
| N6 | **Analytics.** Every event in §9.3 is logged with `role`, `source` (OneLink, Discover, org, Reach) and `platform`. | An event row exists for each step of the 01 and 02 flows in the prototype. |
| N7 | **Idempotent jobs.** Crons and webhooks MAY run twice without sending twice or writing duplicate rows. | A replayed Zoom `meeting.ended` webhook or digest run causes no second email or row. |
| N8 | **Retention.** The user chooses 30, 90 or 365 days, or "until deleted", for notes and transcripts. Roster data is deleted 90 days after a university agreement ends. | A scheduled purge removes expired rows. A test covers each retention option. |
| N9 | **Public routes work without a session.** Crons, webhooks, public OneLink APIs, guardian-consent links and `/join` MUST be reachable without a cookie. | A cookieless request to each returns its own response, not a redirect to `/sign-in`. `proxy.ts:12-33` is the defect today. |
| N10 | **Mobile first.** Every mentee and mentor surface works at 375 px width. The app is installable as a PWA. | The prototype is checked at 375 px and 1280 px. |

### 5.3 Dependencies and config

| Item | Use | Status |
|---|---|---|
| Supabase (Postgres, RLS, storage) | All data | In use |
| Better Auth (`lib/auth.ts:52`) | Sign-in: email, Google. Magic link and Apple are to add. | In use |
| OpenAI `gpt-4o-mini` via LangChain / AI SDK | Every `[A]` step | In use. Env var `OPENAI_API_KEY`. |
| Resend | Email | In use. `RESEND_API_KEY`, `EMAIL_FROM`. |
| Google APIs (Calendar, Meet) | Availability, events, Meet links | Read-only today. 03 needs write scopes. |
| Zoom | Optional meeting provider | In use, recording forced off |
| Vercel (hosting, crons) | Hosting | `vercel.json`. `CRON_SECRET`. |
| Payment provider for UAE payouts | Paid offers, payouts | `[ASSUMPTION - provider still [PAYMENT PROVIDER]; the user must decide before phase 2]`. Stripe SDK installed, unused. |
| Hosting region | Data residency for the university DSA | `[ASSUMPTION - [REGION] undecided; the user must decide before the first data-sharing agreement]` |

## 6. Data

See [04-4f.md §File](04-4f.md#file-where-data-is-saved).

### 6.1 Connector checks

Not a data source at the system level. Sub-feature 03 (Google Calendar, LinkedIn) brings data in and carries its own §6.1.

## 7. UX

Each sub-feature has its own clickable prototype under `NN-*/05-prototype/index.html`. The key surface for the system is the **session page** (`app/focuses/[id]/page.tsx:111`). That is where advice becomes steps, and where the loop either closes or breaks.

Design system: [guidelines](https://havetml.com/f/mZDfJ7YyDA), [tokens](https://havetml.com/f/BuURtMjEs9). Existing static screens: [product map](https://havetml.com/f/ezjacujM4Z).

## 8. Edge cases (system)

| Case | Expected behaviour |
|---|---|
| The model is down or times out during the AI notes | The session still counts as held. Typed notes stay editable. The notes retry in the background, and the user sees "Notes are still being written". |
| A participant is under 18 | Recording, Reach and the public OneLink are off. Guardian consent comes before any collaboration. The badge shows only to org members. |
| A member leaves the university or has their affiliation revoked | The badge is removed. History is kept for the member. The org loses access to their counts after the term report is generated. |
| The same person is a mentor and a mentee | Role `both`. OneLink page mode `both`. The streak is computed for each role, and the stricter state shows. |
| A request gets no answer | It expires after 7 days, with a nudge at 48 hours. The mentee sees suggested alternatives. |
| A mentor never confirms the notes | The notes count as confirmed after 72 hours unless edited. The mentor's streak for that week is not kept. |
| Locale and content language differ | The UI follows `profiles.language`. AI output follows the language of the user who reads it. A mixed session produces notes in each reader's language. `[ASSUMPTION - PRD-05 and the school pilot plan say notes follow the language spoken; this is open item 6 in 05-arabic-rtl for the user to decide]` |
| A university email bounces | The invite shows as bounced in the org's invite list, and staff can resend or correct it. |

## 9. Metric That Matters and eval

### 9.1 Metric That Matters

**Loop completion rate.** The share of new pairs (collaborations created in the period) that, within 30 days of pairing, hold **at least two sessions** where **both people confirmed the notes** and **both gave feedback**.

| Gate | Threshold | When measured |
|---|---|---|
| Phase 0 · Internal | 2 complete loops between team members (count, not a rate) | End of phase 0 |
| Phase 1 · Closed beta | **≥ 40%** of pairs `[ASSUMPTION - starting hypothesis; reset after 4 weeks of beta data]` | Weekly for 4 weeks |
| Stop rule | If **under 30%** of pairs have met even once by week 3 of the pilot, stop building and work with the people (from the school pilot plan) | Week 3 |

### 9.2 Supporting goals (from PRD-01 and PRD-02; hypotheses)

| Goal | Metric | Target |
|---|---|---|
| People get set up fast | New users who publish a OneLink within 7 days | 60% |
| The first conversation happens | Mentees with a booked or accepted session within 14 days | 40% |
| Advice turns into action | Sessions with notes confirmed by both within 24 hours | 70% |
| People come back | Mentees with an active weekly streak in week 4 | 35% |
| Mentors keep helping | Mentors with 2+ sessions in their first month | 50% |
| University pilot works | Invited students verified / verified students paired / sessions per pair | 70% / 60% / 1.5 |

### 9.3 Events (minimum)

`signup_completed`, `role_selected`, `onelink_published`, `onelink_shared`, `offer_created`, `match_viewed`, `request_sent`, `request_accepted`, `session_booked`, `session_held`, `recording_consented`, `notes_ready`, `notes_confirmed`, `feedback_submitted`, `step_completed`, `streak_week_kept`, `checkout_completed`, `payout_enabled`, `org_created`, `domain_verified`, `members_invited`, `affiliation_claimed`, `affiliation_verified`, `programme_joined`, `match_proposed`, `match_approved`, `intro_accepted`, `pair_first_session`, `term_report_generated`.

### 9.4 Eval per `[A]` step

Each golden set is built and owned by the sub-feature that owns the step. Every set has EN and AR cases.

| Step | Owner | Golden set | Gate |
|---|---|---|---|
| B4 Goal sharpener | 01 | `gs-goal-sharpener-v1`: 40 vague goals (20 EN, 20 AR) with reviewer-approved outcomes | ≥ 90% have an outcome, a date and 3–5 milestones; ≥ 85% rated "faithful to what I said" by 2 reviewers |
| C2 Match reasons | 02 | `gs-match-reasons-v1`: 30 mentee–mentor pairs with their matched features | 100% of reasons trace to a real profile field (no invented facts); ≥ 80% rated "useful" |
| C4 Request note | 01 | `gs-request-note-v1`: 25 goal + mentor + offer triples | ≥ 80% sent with light or no edits in a reviewer test; 0 notes that misstate the mentor's background |
| D2 Pre-session brief | 01 | `gs-session-brief-v1`: 20 collaborations with goals, open steps and last feedback | ≥ 80% rated "I would use this" by the mentor reviewer |
| E1 AI notes | 01 / 03 | `gs-session-notes-v1`: 20 transcripts and 20 typed-note sets, with hand-written reference notes | Step recall ≥ 0.85; owner assignment accuracy ≥ 0.90; invented decisions or steps ≤ 2% |
| Profile import (CV / LinkedIn) | 03 | `gs-profile-import-v1` | See 03-connected-accounts §9 |
| Reach draft | 04 | `gs-reach-draft-v1` | See 04-reach §9 |
| Reach reply classifier | 04 | `gs-reach-reply-class-v1` | See 04-reach §9 |
| Language of every `[A]` output | 05 | `gs-arabic-output-v1`: 30 Arabic inputs across goal sharpener, notes and brief | See 05-arabic-rtl §9 |

## 10. Objectives and anti-objectives

**This milestone IS**

- One loop that a university cohort can run for a term: verify, pair, meet, notes, steps, feedback, streak, report.
- Free offers first. Paid offers sit behind a flag until the payment provider is chosen.
- Responsive web plus an installable PWA, in English and Arabic.
- Privacy and safety guardrails (N1–N4) as launch blockers, not polish.

**This milestone is deliberately NOT**

| Not building | Why |
|---|---|
| An open, ranked marketplace with star ratings | We will not beat ADPList's free catalogue. Ranking by stars invites the anti-persona and breaks the university's trust. Discover shows matches, not a storefront. |
| Group sessions, events and AMAs | The 1:1 loop is unproven. Groups double the scheduling and notes surface. |
| Native iOS and Android apps | A PWA covers mobile for the beta at a fraction of the cost. Revisit after one campus. |
| The MCP connector | Plan v0.3 places it after the first campus. Without the campus graph, a connector is a wrapper. |
| An alumni CRM, giving or event ticketing | That is PeopleGrove's and Graduway's product. It is a disqualifier in the ICP. |
| LMS or SIS integration, university SSO | A pilot must start without IT projects. SSO is V2. |
| LinkedIn automation or mass outreach | Reach is approval-first by design. Mass automation risks account bans and the university's reputation. |
| Recording or Reach for under-18s | Safeguarding. Notes are typed for minors. |
| Mentor take-rate optimisation | One flat `[FEE]`% on paid offers only, until there is volume to optimise. |
| A custom voice clone, or storing audio from the student agent | Privacy for minors. There is no product need in the beta. |
