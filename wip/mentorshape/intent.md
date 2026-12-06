# Intent · mentorshape

## Why

A UAE careers office runs mentoring with spreadsheets and WhatsApp. Pairs often never meet. When they do, the advice is forgotten within a week, and at the end of term there is nothing to report. mentorshape removes that whole job: verify the people, pair them with a reason, get them into a session, write the notes, turn advice into steps, and bring them back every week.

Most of the pieces already exist in code: tables, routes and AI summarisers. They are not on the path a real person walks. The session page does not show notes, confirmation or feedback. Crons and webhooks are blocked by the proxy. The guardian gate is not mounted. This PCP sets one shape for the whole product, so engineering wires what exists before building more.

## Lands here

| Surface | Path | What the person sees |
|---|---|---|
| Public OneLink | `app/m/[handle]/page.tsx:127` | Profile, goals, offers, verified badge, a book or request button |
| Onboarding | `app/onboarding/page.tsx:34`, `app/mentor/onboarding/page.tsx:16` | Role, profile, org claim, goal sharpener, consent |
| Home | `app/dashboard/page.tsx:7` | Next session, requests, goal, latest notes, streak |
| Requests inbox | `app/dashboard/collaborations/page.tsx:294` | Accept, decline or counter, with a fit summary |
| Session page | `app/focuses/[id]/page.tsx:111` | Brief, consent, notes, confirm, two-way feedback |
| Goals and plan | `app/dashboard/mentee/goals/[goalId]/page.tsx:18` | Goal, milestones, steps, progress |
| Counsellor and org | `app/dashboard/counselor/page.tsx:90`, `app/dashboard/org/workspace/page.tsx:26` | Import, verify, pair, dashboard, term report |
| Email | `lib/email/templates.ts:89` | Digest, reminders, invites, intros, guardian consent |
| Marketing | `app/(marketing)/page.tsx:18` | For mentors, for universities, pricing |

## Wired to

| Piece | Path | Role |
|---|---|---|
| Auth | `lib/auth.ts:52` | Better Auth: email and Google sign-in |
| Profile bootstrap | `lib/auth-helpers.ts:73` | Creates the profile on first sign-in |
| Route guard | `proxy.ts:12-33` | Public-route list. It needs crons, webhooks and `/join` added (N9). |
| Goal sharpener | `lib/ai/goal-shaper.ts:131` | `[A]` B4 |
| Session brief | `lib/ai/focus-planner.ts:512` | `[A]` D2 |
| Notes from transcript | `lib/ai/transcript-summarizer.ts:349` | `[A]` E1 |
| Notes from typed notes | `lib/ai/notes-summarizer.ts:321` | `[A]` E1 fallback |
| Match ranking | `supabase/migrations/026_b3_programmes_pairing.sql:96` (`generate_match_suggestions`) | `[C]` C1 |
| Both-accept trigger | `supabase/migrations/026_b3_programmes_pairing.sql:251` | Creates the collaboration |
| Booking | `app/api/collaborations/[id]/focuses/route.ts:165` | `[C]` D1 |
| Consent API | `app/api/focuses/[id]/consent/route.ts:87` | `[H]` D3 |
| Recording eligibility | `supabase/migrations/029_b6_sessions_recording_notes.sql:166` | Enforces N2 and N4 |
| Grades API | `app/api/focuses/[id]/grade/route.ts:133` | `[H]` E3 |
| Digest cron | `app/api/cron/digest/route.ts:18` | `[C]` E5 |
| Email client | `lib/email/client.ts:25` | Resend |
| i18n | `lib/i18n/context.tsx:20` | Locale and direction (05) |
| CSV import | `app/api/counselor/csv-import/route.ts:25` | `[C]` A2 |

## Not this

| Easy to confuse with | Why it is different | Who owns it |
|---|---|---|
| An open mentor marketplace (ADPList) | Discover shows matches with reasons, not a ranked catalogue | §10 of `03-prd.md` |
| An alumni CRM (PeopleGrove, Graduway) | No giving, events or alumni records. Only programme pairing and outcomes. | §10 of `03-prd.md` |
| A meeting notetaker (Fireflies, Granola) | Notes exist to create steps tied to a goal, and to bring the pair back | `03-connected-accounts/` |
| The 2025 repo `bezingo/mentorshape` | Archived. Not merged. | Repo state plan, [HaveTML](https://havetml.com/f/d7vfwmzv7A) |
| The MCP connector | After the first campus | §10 of `03-prd.md` |
