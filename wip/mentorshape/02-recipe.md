# 02 · Standardized Recipe: mentorshape (MACRO)

> This is the whole product as one chain, from a university signing up to a term report. Each step names the sub-feature that owns it. **Full prompts and output schemas for every `[A]` step are in that sub-feature's own `02-recipe.md`.** This file does not repeat them.
>
> Tags: `[H]` human, `[C]` deterministic code, `[A]` agentic (LLM).
> Rule 5: the model is used only for judgment (classification, drafting, summarisation, extraction). Routing, ranking, retries and transforms are code.
>
> All code anchors are on branch `cursor/m0-school-pilot-mvp-7931` (commit `16508a7`), mapped 6 Dec 2026.

## The chain

### Stage A · Set up the institution (owner: [02-org-pilot](02-org-pilot/))

**A1 `[H]` Staff create the org workspace.**
- Input: name, crest, type (university or school), email domains.
- Output: one `organizations` row (`supabase/migrations/001_initial.sql:97`) and an owner `org_members` row (`001:195`).
- Code: `app/dashboard/org/workspace/page.tsx:26`.
- `[ENHANCEMENT - 02·F2]` Domain ownership is not checked. The PRD requires a DNS record or a confirming staff email.

**A2 `[C]` Import the roster and send invites.**
- Input: a CSV of students and alumni.
- Output: `org_invites` rows (`024:108`), and an EN/AR invite email for each row.
- Code: parser at `lib/csv/participant-parser.ts:54`, import at `app/api/counselor/csv-import/route.ts:25`, send at `app/api/org/invites/route.ts:184`.
- `[ENHANCEMENT - 02·F4]` CSV import creates pending `org_members` rows and sends no email (`app/api/counselor/csv-import/route.ts:149-157`). Only `/api/org/invites` sends.

### Stage B · Get in (owner: [01-core-loop](01-core-loop/))

**B1 `[H]` A person signs up, claims a handle and picks a role.**
- Input: email or Google, a handle, and a role (mentor, mentee, both or reverse mentor).
- Output: `profiles` row (`001:17`) with `public_handle` and `role` (`024:25`).
- Code: `app/(auth)/sign-up/page.tsx:37`, `app/api/profile/handle/route.ts:7`, `app/api/onboarding/complete/route.ts:20`.
- `[ENHANCEMENT - 01·F1]` No magic link and no Apple sign-in. `[ENHANCEMENT - 01·F2]` The role UI offers only mentee, mentor and org_admin (`components/onboarding/role-selection-step.tsx:28`).

**B2 `[C]` Age gate. If the person is a minor, ask a guardian for consent.**
- Input: date of birth.
- Output: `is_minor` result (`024:138`), and a `guardian_consents` row (`030:76`) with an EN/AR email.
- Code: `app/api/onboarding/complete/route.ts:37-66`, `app/api/guardian-consent/route.ts:124`.
- `is_minor` returns NULL when there is no date of birth, and divides days by 365, so it flips about four days early (`024:138`). The guardian email reads a `locale` field that does not exist (`app/api/guardian-consent/route.ts:122`), so it always goes out in English.
- `[ENHANCEMENT - N4]` Onboarding only sets a flag (`app/api/onboarding/complete/route.ts:62`). It never sends the guardian email.

**B3 `[C]` Verify the affiliation (owner: 02).**
- Input: org, kind (student, alumni or staff), and a university email or evidence.
- Output: `affiliations` row (`025:75`) set to verified, and the badge appears.
- Code: trigger `refresh_affiliations_on_verify` at `025:353`.
- `[ENHANCEMENT - 02·F6]` The table for codes sent to a university email exists (`verification_codes`, `025:122`) but nothing uses it. Any domain an admin types auto-verifies members (`app/api/org/affiliations/route.ts:130-143`).

**B4 `[A]` Sharpen the mentee's goal.**
- Input: the mentee's own words about what they want.
- Output: a goal with an outcome, a date and 3–5 editable milestones (`goals` `001:66`, `goal_milestones` `001:81`).
- Code: `lib/ai/goal-shaper.ts:131`, `lib/ai/goal-planner.ts:171`.
- Why code cannot do it: it turns vague free text into a measurable outcome. That is judgment about meaning.

**B5 `[H]` The mentor sets up.**
- Input: topics, who they help, capacity, availability and a first offer (free allowed).
- Output: `mentor_availability` (`015:59`) and `mentor_offers` (`001:156`).
- Code: `app/mentor/onboarding/page.tsx:16`, `app/api/mentor/onboarding/complete/route.ts:15`.

**B6 `[C]` Publish and share the OneLink.**
- Output: a public page at `/m/[handle]` (`app/m/[handle]/page.tsx:127`), a short link (`share_links` `027:149`), a QR code and a share image.
- Code: `app/api/onelink/share/route.ts:10`.
- `[ENHANCEMENT - 01·F9, 01·F10]` Blocks, reordering and the share image are not built. The QR code calls the external `api.qrserver.com` (`components/onelink/share-button.tsx:111`). The `onelink_blocks` table (`027:39`) is unused.

### Stage C · Find each other (owners: 01 for Discover, 02 for programme matching)

**C1 `[C]` Score and rank candidate mentors.**
- Input: the goal's field and timeline, language, availability, capacity, programme, and pairs that were declined before.
- Output: a ranked list of up to 10 mentors, each with a score and the matched features.
- Code: `generate_match_suggestions` at `026:96`, via `app/api/counselor/matches/suggestions/route.ts:7`.
- `[ENHANCEMENT - 02·F10]` `goal_match` compares goal categories with offer types (`026:159`), which never overlap, so it never fires. Declined pairs are not excluded and can be proposed again.

**C2 `[A]` Write 1–3 human reasons for each match.**
- Input: the matched features from C1, plus both profiles.
- Output: short reasons, for example "Moved from analyst to PM; same BBA programme".
- Why code cannot do it: it picks which overlaps matter to this person and says them in plain words. Today the reasons are template strings (`026:159-169`).
- `[ENHANCEMENT - 01·F18, 02·F10]`

**C3 `[H]` Staff approve pairs.** Programme route only.
- Output: `matches.status` set to `approved`, and an intro email sent in EN/AR.
- Code: `app/api/counselor/matches/approve/route.ts:7`, `app/api/counselor/matches/intro/route.ts:17`.
- `[ENHANCEMENT - 02·F10]` Nothing calls the approve or intro routes. The review screen posts to `app/api/counselor/pairs/route.ts:136`, which creates the collaboration at once (`:306-328`), skipping both-accept and dropping the reasons. The intro route reads a `locale` field that `profiles` does not have (`app/api/counselor/matches/intro/route.ts:114-115`).

**C4 `[A]` Draft the request note.**
- Input: the mentee's goal, the mentor's profile and the offer.
- Output: a short editable first message, plus a fit summary for the receiver.
- Why code cannot do it: it is personal drafting.
- `[ENHANCEMENT - 01·F19]` Not built.

**C5 `[H]` Both people accept, or the receiver declines or counters.**
- Output: `collaborations` row (`001:107`). When both accept a programme match, the trigger `trigger_match_both_accept` (`026:251`) creates the collaboration.
- Code: `app/api/collaborations/[id]/route.ts:143`, `app/api/matches/[id]/respond/route.ts:6`.

### Stage D · Meet (owners: 01, with 03 for connected accounts)

**D1 `[C]` Book a free slot.**
- Input: the mentor's availability minus busy blocks, in the visitor's time zone.
- Output: `focuses` row (`017:60`), and a calendar event with a Meet link for both people.
- Code: slots at `app/api/mentor/availability/slots/route.ts:38`, booking at `app/api/collaborations/[id]/focuses/route.ts:165`.
- `[ENHANCEMENT - 01·F22]` There is no Meet link and no calendar event (TODO at `:468`). Booking ignores time zones (`app/api/collaborations/[id]/focuses/route.ts:359`) and does not check that feedback was given. Google scopes are read-only (`lib/google/calendar-client.ts:19-22`).

**D2 `[A]` Write the pre-session brief.**
- Input: the goal, open steps and the last feedback.
- Output: `focus_agendas` row (`017:97`) with topics and questions.
- Code: `lib/ai/focus-planner.ts:512`.
- Why code cannot do it: deciding what to cover next is judgment.
- Risk to N1: the planner puts each person's individual feedback into a brief both people see. The 01 recipe specifies the fix.

**D3 `[H]` Everyone consents to recording, or nobody does.**
- Output: `focus_recording_consents` rows (`029:10`).
- Code: `app/api/focuses/[id]/consent/route.ts:87`. The eligibility check `check_recording_eligibility` is at `029:166`.
- `[ENHANCEMENT - 01·F24]` There is no recording-consent screen anywhere. (`ConsentGate`, `components/consent/ConsentGate.tsx:34`, is the age and guardian gate, not recording consent.) The notes route takes a transcript from the request body and never checks consent (`app/api/focuses/[id]/summary/generate/route.ts:114`). A missing date of birth counts as adult for recording (`029:153-154`).

**D4 `[H]` Hold the session.** This happens in Meet or Zoom. Zoom recording is forced off (`lib/zoom/client.ts:303`).

### Stage E · Follow through (owner: 01)

**E1 `[A]` Write the AI notes.**
- Input: the transcript, if recorded with consent, or the typed notes (`focus_notes` `029:78`).
- Output: `focus_summaries` (`017:124`) with the summary, decisions, steps with owners and open questions.
- Code: `lib/ai/transcript-summarizer.ts:349` and `lib/ai/notes-summarizer.ts:321`.
- Why code cannot do it: summarising and extracting from a conversation.
- `[ENHANCEMENT - 01·F26]` Not triggered automatically (TODOs at `app/api/webhooks/zoom/route.ts:125`, `:213`).

**E2 `[H]` Both people review and confirm the notes. `[C]` Confirmed steps go into the plan.**
- Output: `action_items` rows (`017:152`).
- Code: `app/api/focuses/[id]/recap/route.ts:118`.
- `[ENHANCEMENT - 01·F27]` There is no confirm step in the UI. The recap route creates steps before anyone confirms (`app/api/focuses/[id]/recap/route.ts:118`).

**E3 `[H]` Both people give feedback (usefulness and honesty, private).**
- Output: `focus_grades` (`020:12`).
- Code: `app/api/focuses/[id]/grade/route.ts:133`.
- `[ENHANCEMENT - 01·F28]` API only, with no form. The next session is not blocked until both have given feedback.

**E4 `[C]` Compute the weekly streak.**
- Input: steps completed and sessions held in the ISO week; for mentors, sessions attended and notes confirmed within 24 hours.
- Output: streak state on the profile.
- `[ENHANCEMENT - 01·F30]` Not built.

**E5 `[C]` Send the digest and reminders.**
- Input: steps due, the next session and unanswered requests.
- Output: an email per the user's setting.
- Code: digest cron at `app/api/cron/digest/route.ts:18`, reminders at `app/api/cron/reminders/route.ts:6` (not scheduled).
- `[ENHANCEMENT - 01·F32]`

### Stage F · Prove it (owner: 02)

**F1 `[C]` Build the org dashboard and term report.**
- Output: counts only (verified members, active pairs, sessions held, goals progressing, alumni hours), as a PDF and a CSV.
- Code: `app/dashboard/counselor/page.tsx:90`, `app/dashboard/counselor/reports/term/page.tsx:49`.
- The privacy boundary MUST hold: no notes, recordings, messages or individual feedback.
- `[ENHANCEMENT - 02·F12, 02·F13, 02·F14]` **The code breaks the boundary today.** The term report reads `focus_grades` and outputs per-pair ratings with names (`app/api/counselor/reports/term/route.ts:87-90`, `:167-182`). The dashboard returns goal and step titles (`app/api/counselor/dashboard/route.ts:139-199`). The term report page reads `report.stats` while the API returns `summary`, so the page cannot render. These routes accept only the `admin` role, so the workspace `owner` is locked out.

### Side chains

- **Reach** (owner: [04-reach](04-reach/), paid, after launch): `[C]` find candidates → `[A]` draft a personal first message → `[H]` approve each send → `[C]` send from the user's own account, within daily caps → `[C]` track replies → `[A]` classify each reply (yes, later, no, referral, out of office, opt-out, unclear) → `[H]` approve the answer. Reach MUST NOT reuse the LinkedIn scrapers in `lib/apify.ts:99` or `lib/firecrawl.ts:6`.
- **Connected accounts and notetaker** (owner: [03-connected-accounts](03-connected-accounts/)): `[H]` connect Google or LinkedIn → `[C]` sync the calendar → `[H]` consent → `[C]` the notetaker joins Meet → `[A]` transcript to notes (this is E1).
- **Arabic and right to left** (owner: [05-arabic-rtl](05-arabic-rtl/)): cuts across every surface. `[C]` locale and direction come from the profile. Every `[A]` step writes in the user's language.

## Recipe summary

| Step | Type | Engine |
|---|---|---|
| A1 Create workspace | H | Org admin |
| A2 Import roster + invite | C | CSV parser, Resend |
| B1 Sign up, handle, role | H | Better Auth |
| B2 Age gate + guardian consent | C | SQL `is_minor`, Resend |
| B3 Verify affiliation | C | Email code, admin queue |
| B4 Sharpen goal | A | gpt-4o-mini, goal shaper |
| B5 Mentor setup | H | Mentor wizard |
| B6 Publish + share OneLink | C | Next.js page, short links |
| C1 Score + rank matches | C | SQL `generate_match_suggestions` |
| C2 Write match reasons | A | LLM (to build) |
| C3 Staff approve pairs | H | Counsellor UI |
| C4 Draft request note | A | LLM (to build) |
| C5 Accept / decline | H | Inbox |
| D1 Book slot + Meet link | C | Availability, Google Calendar |
| D2 Pre-session brief | A | gpt-4o-mini, focus planner |
| D3 Recording consent | H | Consent UI |
| D4 Hold session | H | Meet / Zoom |
| E1 AI notes | A | gpt-4o-mini, summarisers |
| E2 Confirm notes → steps | H + C | Review UI, `action_items` |
| E3 Two-way feedback | H | Feedback form |
| E4 Weekly streak | C | Cron or on-write computation |
| E5 Digest + reminders | C | Cron, Resend |
| F1 Dashboard + term report | C | SQL counts, PDF/CSV |

**Count: 9 `[H]` steps (A1, B1, B5, C3, C5, D3, D4, E2, E3), 5 `[A]` steps (B4, C2, C4, D2, E1).** Ranking, streaks, digests and reports stay deterministic. The model only sharpens, explains, drafts, plans and summarises.
