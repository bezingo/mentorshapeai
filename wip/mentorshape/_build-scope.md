# _build-scope · mentorshape

> This file splits the umbrella into build units. Each unit becomes one SDD cycle: `/sdd:start {slug}`, or by hand, `changes/{slug}/` with `proposal.md`, `spec-delta.md` and `tasks.md`. Never run a cycle for the umbrella slug `mentorshape`.
>
> Grounding: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`. All B0–B8 work is merged there, not on `main`. **The first cycle MUST settle which branch is the base.** The recommendation is to merge the pilot branch into `main` and cut feature branches from `main`, as the SDD guide requires.

## Sequencing (by leverage on the Metric That Matters)

The metric is loop completion: 2 sessions with notes confirmed and two-way feedback within 30 days of pairing. So the order is:

1. unblock the platform;
2. close the loop on the session page;
3. make meeting reliable;
4. make it safe;
5. bring in the university;
6. add Arabic;
7. then add growth surfaces.

| Order | Unit (suggested SDD slug) | Sub-feature | Covers | Phase |
|---|---|---|---|---|
| 0 | `platform-unblock` | system | N9, the data defect, the route conflict, a live deploy | 0 |
| 1 | `session-follow-through` | 01 | 01·F26–F28, 01·F32 | 0 |
| 2 | `session-meet` | 01 + 03 | 01·F21–F25 and the 03 calendar, Meet and consent requirements | 0 |
| 3 | `minor-safety-gate` | system + 01 | N4, guardian consent wired from onboarding, report and block | 0 (launch blocker) |
| 4 | `streak-and-home` | 01 | 01·F29–F31 | 0 |
| 5 | `org-verify-and-badge` | 02 | 02·F2–F8 | 1 |
| 6 | `org-programmes-matching` | 02 | 02·F9–F11, macro step C2 | 1 |
| 7 | `org-dashboard-report` | 02 | 02·F12–F14 | 1 |
| 8 | `arabic-everywhere` | 05 | All 05 P0 requirements | 1 (required for the beta) |
| 9 | `get-in-v2` | 01 | 01·F1–F6 | 1 |
| 10 | `find-each-other` | 01 | 01·F17–F20 | 1 |
| 11 | `onelink-blocks` | 01 | 01·F7–F11 | 1 |
| 12 | `offers-free` | 01 | 01·F12–F13 | 0–1 |
| 13 | `offers-paid` | 01 | 01·F14–F16 (behind a flag) | 2 |
| 14 | `org-later` | 02 | 02·F1, 02·F15–F18 | 2 |
| 15 | `reach` | 04 | All 04 requirements | 2, after legal review |

## Units

### 0 · `platform-unblock`

**Grounded approach.**
- Define `public.get_profile_id()`, or point every policy at one existing function. Policies in migrations 003, 025, 027, 028, 029 and 030 call it, and no migration defines it. `023:360` drops `auth.get_profile_id()`.
- Add the cookieless routes to `proxy.ts:12-33`.
- Remove the duplicate `/` (`app/page.tsx:5` versus `app/(marketing)/page.tsx:18`).
- Schedule `/api/cron/reminders` in `vercel.json`.
- Bring mentorshape.life back. It returned Cloudflare 522 on 6 Dec 2026.

**Acceptance.**
- Migrations apply cleanly to a fresh database.
- A cookieless request to `/api/cron/digest` (with the bearer token), `/api/webhooks/zoom`, `/api/guardian-consent/{token}` and `/join` reaches its handler.
- `/` renders one page.
- Two team members sign in on the live URL.

### 1 · `session-follow-through`

**Grounded approach.**
- Wire the session page `app/focuses/[id]/page.tsx:111` to the routes that already exist: recap (`app/api/focuses/[id]/recap/route.ts:13`), summary generate and edit (`.../summary/generate/route.ts:10`, `.../summary/route.ts:143`), and grade (`.../grade/route.ts:133`).
- Add the confirm step. Confirmed steps go to `action_items` (`017:152`).
- Auto-confirm after 72 hours.
- Block planning the next session in a cycle until both have given feedback.
- Call `sendCollabRequestNotification` (`lib/email/send.ts:247`), which is never called today.

**Acceptance.** These are the Phase 0 exit criteria: two team sessions with notes confirmed by both, steps in the plan, feedback from both, and the digest received.

### 2 · `session-meet`

**Grounded approach.**
- Write scopes for Google Calendar (`lib/google/calendar-client.ts:19-22`).
- Create the event with a Meet link at `app/api/collaborations/[id]/focuses/route.ts:468`.
- A visible time zone on booking.
- A reschedule and cancel policy at `app/api/focuses/[id]/route.ts:279`, `:303`.
- Mount the consent UI on the existing consent API (`app/api/focuses/[id]/consent/route.ts:87`).
- No-show handling.

**Acceptance.** Each 03 and 01·F21–F25 scenario passes. Recording never starts without every consent.

### 3 · `minor-safety-gate`

**Grounded approach.**
- Onboarding calls `app/api/guardian-consent/route.ts:124`. Today it only sets a flag at `app/api/onboarding/complete/route.ts:62`.
- Mount `ConsentGate` on collaboration, session and advisor routes.
- Add block. Report already exists at `app/api/safeguarding/report/route.ts:21`.
- Fix `is_minor` (`024:138`): NULL on a missing date of birth, and the 365-day division. Fix the guardian email language field (`app/api/guardian-consent/route.ts:122`).
- Add the off-platform warning.

**Acceptance.** N4: a minor without approved guardian consent gets 403 on collaboration, session and advisor routes, and sees the waiting screen.

### 4 · `streak-and-home`

**Grounded approach.**
- Add a new streak store and its computation (`[ENHANCEMENT - 01·F30]`). There is no streak code today.
- Home `app/dashboard/page.tsx:7` shows the next session, requests, goal and latest notes above the fold on mobile.

**Acceptance.** 01·F30, F31.

### 5 · `org-verify-and-badge`

**Grounded approach.**
- Domain ownership check (`[ENHANCEMENT - 02·F2]`).
- Org roles: faculty see only their programme.
- Email-code verification using the unused `verification_codes` table (`025:122`).
- Admin queue with bulk approve (`app/dashboard/org/affiliations/page.tsx:31`).
- Badge on the OneLink and on cards.

**Acceptance.** 02·F2–F8.

### 6 · `org-programmes-matching`

**Grounded approach.**
- Keep SQL ranking (`026:96`).
- Add the `[A]` reasons writer (macro step C2), with the template reasons from `026:159-169` as the fallback.
- The approve and intro routes exist (`app/api/counselor/matches/approve/route.ts:7`, `app/api/counselor/matches/intro/route.ts:17`) but nothing calls them. Point the review screen at them instead of `app/api/counselor/pairs/route.ts:136`, which creates the collaboration at once.
- Make sure the both-accept trigger `026:251` is the only way a collaboration starts.
- Fix `goal_match` (`026:159`) and exclude declined pairs.

**Acceptance.** 02·F9–F11, and the `gs-match-reasons-v1` gate.

### 7 · `org-dashboard-report`

**Grounded approach.**
- Remove the per-pair ratings with names (`app/api/counselor/reports/term/route.ts:87-90`, `:167-182`) and the goal and step titles (`app/api/counselor/dashboard/route.ts:139-199`). Counts only, read from the analytics events and session counts.
- Fix the `report.stats` and `summary` mismatch so the page renders. Let the `owner` role in.
- A PDF and CSV export from `app/dashboard/counselor/reports/term/page.tsx:49`.
- An RLS test proving the N1 privacy boundary.

**Acceptance.** 02·F12–F14 and N1.

### 8 · `arabic-everywhere`

**Grounded approach.**
- Render `lang` and `dir` on the server from `profiles.language`. Today `app/layout.tsx:55` hard-codes `lang="en"` and the locale lives in localStorage (`lib/i18n/context.tsx:26`).
- Translate the hard-coded pages.
- Add AR versions of the digest, reminder and collab-request emails.
- Add the shared language fragment to every `[A]` prompt.

**Acceptance.** All 05 P0 requirements, and `gs-arabic-output-v1`.

### 9 to 15

Each covers the listed F-IDs in its sub-feature PRD. Acceptance equals the sub-feature PRD acceptance column for those IDs.
- `reach` MUST NOT start before the legal review (UAE data protection, GDPR, anti-spam) is signed off.
- `offers-paid` MUST NOT start before the payment provider is chosen.

## Backlog

The mentorshape repo has no `docs/state/backlog/items.yaml`. `[ASSUMPTION - create one backlog item per unit above when the SDD process is adopted in this repo]`.
