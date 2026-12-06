# 02 · Standardized Recipe: Connected accounts and Meet notetaker

> Sub-feature 03. The macro chain is in [../02-recipe.md](../02-recipe.md). This slice is the side chain "Connected accounts and notetaker" and it feeds macro steps **D1** (book a slot), **D3** (consent), **D4** (hold the session) and **E1** (AI notes).
> Tags: `[H]` human, `[C]` deterministic code, `[A]` agentic (LLM). Rule 5: the model is used only for judgment.
> Code anchors: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`. Migrations are `supabase/migrations/NNN:line`.
> Requirement IDs refer to [03-prd.md](03-prd.md).

## Chain 1 · Connect Google and keep calendars in sync

**S1 `[H]` Choose permissions.** (macro D1 side chain; F1)
- Input: the Connected accounts screen, with one switch per permission: "See when you are busy", "Add sessions to your calendar with a Meet link", "Send email from your Gmail" (P1).
- Output: a list of chosen permissions.
- Store: none until S2 succeeds.
- Code: none. Connect is one button on the mentor availability page (`app/dashboard/mentor/availability/page.tsx:21`, `components/mentor/calendar/CalendarConnectCard.tsx:69`). `[ENHANCEMENT - F1]`

**S2 `[C]` Run Google OAuth with only the chosen scopes.** (F1)
- Input: chosen permissions, the profile ID.
- Output: encrypted access and refresh tokens, the granted scopes, the primary calendar ID.
- Store: `calendar_connections` (`015:30`).
- Code: URL `lib/google/calendar-client.ts:48` (fixed scopes at `:19-22`, `include_granted_scopes` at `:56`), callback `app/api/mentor/calendar/callback/route.ts:30`, state and encryption `lib/crypto/tokens.ts:170`, `:121`.
- `[ENHANCEMENT - F1]` Map each switch to its scope and store the granted scopes. The callback error path sends everyone to `/mentor/onboarding` (`app/api/mentor/calendar/callback/route.ts:17`), so mentees cannot connect.

**S3 `[H]` Choose which calendars count as busy.** (F2)
- Input: the person's calendar list (read with `calendarList.list`).
- Output: chosen calendar IDs.
- Store: `calendar_connections`, new list field. Today one `calendar_id` (`015:37`). `[ENHANCEMENT - F2]`

**S4 `[C]` Sync busy blocks.** (F2, N3.1, N3.6)
- Input: chosen calendars, a 14-day window (`app/api/mentor/calendar/sync/route.ts:8`).
- Output: busy intervals in UTC.
- Store: `calendar_busy_blocks` (`015:83`).
- Fire: on connect (`app/api/mentor/calendar/callback/route.ts:155-183`), manual sync (`app/api/mentor/calendar/sync/route.ts:18`), Google push (`app/api/mentor/calendar/webhook/route.ts:25`, channel at `lib/google/calendar-webhooks.ts:35`).
- `[ENHANCEMENT - F2]` Use `freebusy.query` instead of `events.list` (`lib/google/calendar-client.ts:207`). Stop storing event titles (`015:89`, written at `app/api/mentor/calendar/callback/route.ts:174`). Convert all-day events in the calendar's time zone, not UTC (`calendar-client.ts:241-246`). Renew push channels on a schedule; today renewal runs only on manual sync (`app/api/mentor/calendar/sync/route.ts:148`) and `getConnectionsNeedingRenewal` (`calendar-webhooks.ts:252`) has no caller.

**S5 `[C]` Compute bookable slots.** (macro D1; F2)
- Input: `mentor_availability` (`015:59`) minus `calendar_busy_blocks`, in the viewer's time zone.
- Output: open slots.
- Code: `app/api/mentor/availability/slots/route.ts:38` (busy read at `:156`). Booking re-checks the mentor's busy blocks (`app/api/collaborations/[id]/focuses/route.ts:376-395`).

**S6 `[C]` Create the Google event with a Meet link.** (macro D1; F3, F4, N3.5)
- Input: the new session (`focuses` row inserted at `app/api/collaborations/[id]/focuses/route.ts:401`), both people's emails.
- Output: one event on the host's calendar with both people as guests and a conference request. Google emails both.
- Store: `focuses.meeting_url`, `meeting_id`, `meeting_provider` (`017:60`), plus new Google event ID, etag and synced time. `[ENHANCEMENT - F3]`
- Code: Missing. TODO at `app/api/collaborations/[id]/focuses/route.ts:468`. Only Zoom is created today (`:435`). `[ENHANCEMENT - F4]`

**S7 `[C]` Keep edits in step both ways.** (F2, F3)
- mentorshape to Google: reschedule and cancel (`app/api/focuses/[id]/route.ts:171`, cancel `:279`, reschedule `:303`) update or cancel the Google event. TODO at `:434`. `[ENHANCEMENT - F3]`
- Google to mentorshape: a push notification re-reads events mentorshape created and updates `focuses.scheduled_at` or flags the session. `[ENHANCEMENT - F2]`

**S8 `[C]` Check connection health.** (F6)
- Input: any refresh failure or 401 from Google.
- Output: account status "Needs reconnect", a banner, one email, Gmail sends paused.
- Store: new status fields on `calendar_connections`. `[ENHANCEMENT - F6]`
- Code: a failed refresh returns `null` silently (`lib/google/calendar-client.ts:150-158`). Manual sync returns `CALENDAR_AUTH_FAILED` (`app/api/mentor/calendar/sync/route.ts:50`).

**S9 `[H]` Disconnect, and choose to keep or delete synced data.** (F7)
- Input: a confirm sheet that says booked sessions stay in both calendars but will no longer update.
- Output: the choice.
- Code: `components/mentor/calendar/CalendarConnectionStatus.tsx:83` (disconnect button with confirmation). `[ENHANCEMENT - F7]` No keep-or-delete choice and no message.

**S10 `[C]` Revoke, stop and delete.** (F7)
- Output: token revoked, push channel stopped, busy blocks and connection deleted.
- Code: `app/api/mentor/calendar/disconnect/route.ts:16` (stop channel `:46`, revoke `:55`, delete busy blocks `:63`, delete connection `:74`).

## Chain 2 · Consent-first notetaker

**S11 `[C]` Decide whether recording is possible at all.** (macro D3; F16, N3.4)
- Input: both people's dates of birth, session status.
- Output: `eligible` and a reason. If anyone is under 18, the recording question is hidden.
- Code: `check_recording_eligibility` (`029:166`), `is_minor` (`029:143`), trigger `trigger_update_focus_minor_status` (`029:254`), consent route rejects minors (`app/api/focuses/[id]/consent/route.ts:143`).
- `[ENHANCEMENT - F16]` `is_minor` returns null for a missing date of birth (`029:153-154`) and the eligibility check treats null as adult (`029:196`). Unknown age MUST count as under 18.

**S12 `[H]` Each person answers the recording question.** (macro D3; F8)
- Input: the booking page (recording choice) and the session card.
- Output: one consent row per person: granted or denied, later revoked.
- Store: `focus_recording_consents` (`029:10`).
- Code: `app/api/focuses/[id]/consent/route.ts:87`. `[ENHANCEMENT - F8]` No UI. Guests are not covered (eligibility reads mentor and mentee only, `029:200-207`).

**S13 `[C]` Remind, then default to no.** (F9)
- Input: sessions starting soon with a pending answer.
- Output: one reminder per person. At start time, pending counts as denied.
- Store: `scheduled_reminders` (`030:19`) with a new consent reminder type. `[ENHANCEMENT - F9]`
- Code: reminders cron exists but is not scheduled (`app/api/cron/reminders/route.ts:6`).

**S14 `[C]` The bot joins and announces itself.** (macro D4; F10, F11, N3.3)
- Input: an eligible session at start time, its Meet link.
- Output: "mentorshape notetaker" joins within 60 seconds and posts in chat who agreed and how to stop it.
- Store: new notetaker run record. `[ENHANCEMENT - F10]`
- Gate: re-run S11 at join time and on every consent change. If not eligible, do not join, or leave.
- Code: Missing. No bot provider.

**S15 `[H]` Anyone stops the recording.** (F11)
- Input: "stop recording" in the Meet chat, removing the bot, or "Stop notetaker" on the session card.
- Output: recording ends within 10 seconds, consent marked revoked, the session card shows who stopped it and when.
- Store: `focus_recording_consents.revoked_at` (`029:18`), `focuses.recording_ended_at` (`029:66`).

**S16 `[C]` Save the transcript after the call and apply the keep option.** (F13, F14)
- Input: the provider's "transcript ready" webhook.
- Output: transcript segments stored encrypted with an expiry. Video stored only if "also video" was chosen.
- Store: new transcript store `[ENHANCEMENT - F13]`, `focuses.transcript_generated_at` (`029:68`).
- Code: the Zoom analogue stores URLs only (`app/api/webhooks/zoom/route.ts:134`, `:205-206`).

**S17 `[A]` Turn the transcript into AI notes.** (macro E1; F13) Engine: `gpt-4o-mini`, temperature 0.5. Code: `lib/ai/transcript-summarizer.ts:349`, route `app/api/focuses/[id]/summary/generate/route.ts:10`. Writes `focus_summaries` (`017:124`) and, through `createActionItemsFromSummary` (`lib/ai/transcript-summarizer.ts:467`), `action_items` (`017:152`).

Why code cannot answer it: it has to read a real conversation, decide what was actually decided, and turn advice into steps with the right owner. That is summarisation and extraction of meaning.

The typed-notes variant of E1 is owned by [01-core-loop](../01-core-loop/). Its prompts are at `lib/ai/notes-summarizer.ts:51` (system) and `lib/ai/notes-summarizer.ts:70` (user). Both variants share the golden set `gs-session-notes-v1`.

System prompt (verbatim, `lib/ai/transcript-summarizer.ts:90`):

```text
You are an expert meeting summarizer specializing in mentor-mentee focus sessions.
Your role is to analyze meeting transcripts and extract actionable insights, decisions, and next steps.

Guidelines for creating effective summaries:
1. SUMMARY should capture the key discussion points and outcomes in 2-4 paragraphs
2. KEY DECISIONS should be concrete decisions made during the session
3. ACTION ITEMS should be specific, actionable tasks with clear ownership
4. Distinguish between MENTEE action items (learning, practice, tasks) and MENTOR action items (resources, introductions, reviews)
5. MILESTONE UPDATES should suggest status changes based on discussion content
6. Assign PRIORITY based on urgency and impact discussed
7. suggested_due_days should reflect realistic timeframes mentioned or implied
8. Be accurate - only extract what was actually discussed, don't invent
9. OVERALL_SENTIMENT reflects the tone: positive (progress/excitement), neutral (standard check-in), concerned (blockers/challenges)
10. SESSION_EFFECTIVENESS (1-5) rates how productive the session was based on content depth
```

User prompt (verbatim, `lib/ai/transcript-summarizer.ts:108`; doubled braces are LangChain escapes for literal braces):

```text
Analyze the following focus session transcript and generate a comprehensive summary.

**SESSION INFO:**
- Duration: {duration_minutes} minutes
- Date: {session_date}
- Mentee: {mentee_name}
- Mentor: {mentor_name}

**GOAL CONTEXT:**
- Goal: {goal_title}
- Description: {goal_description}
- Success Definition: {success_definition}

**CURRENT MILESTONES:**
{milestones_text}

**SESSION AGENDA (if available):**
{agenda_text}

**TRANSCRIPT:**
{transcript}

Generate a summary with:
1. A comprehensive SUMMARY (2-4 paragraphs covering main discussion points)
2. KEY DECISIONS made during the session (if any)
3. MENTEE ACTION ITEMS - tasks for the mentee to complete
4. MENTOR ACTION ITEMS - tasks for the mentor to complete
5. MILESTONE UPDATES - suggested status changes based on discussion
6. OVERALL SENTIMENT of the session
7. SESSION EFFECTIVENESS rating (1-5)

Return ONLY valid JSON with this exact structure:
{{
  "summary": "Comprehensive summary of the focus session...",
  "key_decisions": [
    {{
      "decision": "What was decided",
      "context": "Why this decision was made",
      "impact": "high|medium|low"
    }}
  ],
  "mentee_action_items": [
    {{
      "title": "Action item title",
      "description": "Detailed description of what needs to be done",
      "assignee": "mentee",
      "priority": "high|medium|low",
      "suggested_due_days": 7
    }}
  ],
  "mentor_action_items": [
    {{
      "title": "Action item title",
      "description": "Detailed description of what needs to be done",
      "assignee": "mentor",
      "priority": "high|medium|low",
      "suggested_due_days": 7
    }}
  ],
  "milestone_updates": [
    {{
      "milestone_title": "Milestone that was discussed",
      "suggested_status": "not_started|in_progress|completed|blocked",
      "notes": "Why this status change is suggested"
    }}
  ],
  "overall_sentiment": "positive|neutral|concerned",
  "session_effectiveness": 4
}}

IMPORTANT:
- Only include action items that were actually discussed or implied
- Only suggest milestone updates for milestones that were explicitly discussed
- Be specific in descriptions - avoid generic statements
- If no decisions/items/updates apply, use empty arrays []
```

Output schema (Zod-style, as it should be given to the model; counts and lengths are enforced after the call):

```ts
const KeyDecision = z.object({
  decision: z.string(),
  context: z.string(),
  impact: z.enum(['high', 'medium', 'low']),
})
const ActionItem = z.object({
  title: z.string(),
  description: z.string(),
  assignee: z.enum(['mentee', 'mentor']),
  priority: z.enum(['high', 'medium', 'low']),
  suggested_due_days: z.number().int().optional(),
})
const MilestoneUpdate = z.object({
  milestone_title: z.string(),
  suggested_status: z.enum(['not_started', 'in_progress', 'completed', 'blocked']),
  notes: z.string(),
})
export const FocusSummary = z.object({
  summary: z.string(),
  key_decisions: z.array(KeyDecision),
  mentee_action_items: z.array(ActionItem),
  mentor_action_items: z.array(ActionItem),
  milestone_updates: z.array(MilestoneUpdate),
  overall_sentiment: z.enum(['positive', 'neutral', 'concerned']),
  session_effectiveness: z.number().int(),
})
// After the call: cap key_decisions at 10, mentee items at 10, mentor items at 5,
// milestone updates at 10; clamp suggested_due_days to 1..90 and session_effectiveness to 1..5.
```

Gaps against the PRD:
- `[ENHANCEMENT - F13]` The code schema (`lib/ai/transcript-summarizer.ts:10-47`) uses `.min` and `.max` on strings, arrays and numbers. Move those checks after the call.
- `[ENHANCEMENT - F13]` Not triggered after the call. The webhook TODOs are at `app/api/webhooks/zoom/route.ts:125` and `:213`. The route takes the transcript from the request body (`app/api/focuses/[id]/summary/generate/route.ts:114`) instead of the stored transcript.
- `[ENHANCEMENT - F13]` No consent gate. The route MUST refuse unless `check_recording_eligibility` was eligible for the whole recorded span. This is a code check before the model is called.
- `[ENHANCEMENT - F13]` No reader language (system N5). There is no "open questions" field, although macro E1 lists open questions.

Proposed additions (not in code). Append to the system prompt:

```text
11. Write every text field in {reader_language}. Keep names of people, companies, schools and tools exactly as spoken.
12. The transcript may mix Arabic and English. Read both. Do not translate quotes into the summary; paraphrase them in {reader_language}.
13. OPEN_QUESTIONS are questions raised in the session that nobody answered. Do not invent any.
```

Append to the output schema: `open_questions: z.array(z.string())` and `language: z.enum(['en', 'ar'])`. The notes are generated once per distinct reader language in the session (umbrella §8, "Locale and content language differ").

**S18 `[H]` Both people review and confirm the notes.** (macro E2) Owned by [01-core-loop](../01-core-loop/). Code: `app/api/focuses/[id]/recap/route.ts:118`, summary edit `app/api/focuses/[id]/summary/route.ts:143`.

**S19 `[C]` Purge on the retention schedule.** (F13, F14, system N8)
- Input: transcript and recording expiry from the person's retention setting, and the keep option.
- Output: expired transcripts and recordings deleted.
- Code: Missing. No retention column or purge in any migration. `[ENHANCEMENT - F13]`

## Chain 3 · Import a profile from LinkedIn or a CV

**S20 `[H]` Start an import.** (F17)
- Input: "Import from LinkedIn" or "Upload a CV".
- Code: `components/profile/profile-import-section.tsx:26`, mounted at `app/dashboard/profile/page.tsx:474`.

**S21 `[C]` Fetch the source.** (F17)
- LinkedIn OAuth: `app/api/auth/linkedin/callback/route.ts:21`, `userinfo` at `lib/linkedin.ts:112`. Nothing in the UI starts this flow today.
- LinkedIn URL: Apify (`app/api/profile/parse-linkedin-apify/route.ts:25`, `lib/apify.ts:81`), mapped by code without the LLM. Firecrawl (`app/api/profile/parse-linkedin/route.ts:26`, `lib/firecrawl.ts:6`) returns text for S22.
- CV: text extracted from the upload (`app/api/profile/parse-cv/route.ts:26`), then S22.
- `[ENHANCEMENT - F17]` Whether to keep the scrapers is an open question (README).

**S22 `[A]` Parse profile text into fields.** (F17) Engine: `gpt-4o-mini`, temperature 0. Code: `lib/ai/profile-builder.ts:82`, called from `app/api/profile/parse-cv/route.ts:128` and `app/api/profile/parse-linkedin/route.ts:63`. Returns data for review only; nothing is saved.

Why code cannot answer it: CVs and profile pages come in any layout and in English or Arabic. Deciding which line is a job title, which is an employer and which dates belong together is extraction judgment.

System prompt (verbatim, `lib/ai/profile-builder.ts:36`):

```text
You are an expert career parsing engine.
You convert noisy resume or LinkedIn content into clean, structured JSON for a mentoring platform.
Extract the person's name, headline/title, a professional bio/summary, work experiences, education, and skills.
Be concise, avoid hallucinations, and only include information that is clearly present in the source text.
For the bio, extract any summary, about section, or professional overview. If none exists, leave it null.
```

User prompt (verbatim, `lib/ai/profile-builder.ts:42`):

```text
SOURCE PROFILE TEXT:
---
{source_text}
---

Return JSON with the following shape:

{
  "display_name": string | null,
  "headline": string | null,
  "bio": string | null,
  "work_experiences": [
    {
      "company": string,
      "title": string,
      "start_date": "YYYY-MM" | null,
      "end_date": "YYYY-MM" | null,
      "description": string | null
    }
  ],
  "educations": [
    {
      "institution": string,
      "degree": string | null,
      "start_date": "YYYY-MM" | null,
      "end_date": "YYYY-MM" | null
    }
  ],
  "skills": [string]
}

Guidelines:
- Extract the bio from any "About", "Summary", "Profile", or "Overview" section
- Keep the bio concise (max 500 characters) and professional
- For dates, use YYYY-MM format (e.g., "2020-01")
- Only include fields you are confident about
- Do NOT fabricate institutions, companies, dates, or skills
- Skills should be individual skill names, not descriptions
```

Output schema (verbatim from `lib/ai/profile-builder.ts:10`; it already has no `.min`, `.max` or `.length`):

```ts
export const ProfileDataSchema = z.object({
  display_name: z.string().nullable(),
  headline: z.string().nullable(),
  bio: z.string().nullable(),
  work_experiences: z.array(
    z.object({
      company: z.string(),
      title: z.string(),
      start_date: z.string().nullable(),
      end_date: z.string().nullable(),
      description: z.string().nullable(),
    })
  ),
  educations: z.array(
    z.object({
      institution: z.string(),
      degree: z.string().nullable(),
      start_date: z.string().nullable(),
      end_date: z.string().nullable(),
    })
  ),
  skills: z.array(z.string()),
})
// After the call: trim bio to 500 characters; drop dates that are not YYYY-MM.
```

Gaps against the PRD:
- `[ENHANCEMENT - F17]` No reader language (system N5). Proposed addition (not in code), appended to the system prompt:

```text
Write the headline and bio in {reader_language}. Keep company names, school names, degree names and skill names exactly as they appear in the source. Never translate a proper noun.
```

- `[ENHANCEMENT - F17]` The OAuth and Apify paths skip this step and map fields in code (`app/api/auth/linkedin/callback/route.ts:63-99`). That is fine for structured data. Only free text should reach the model.

**S23 `[H]` Review and choose which sections to keep.** (F17)
- Code: `components/profile/import-review-modal.tsx:63`. Cancel saves nothing.

**S24 `[C]` Save the chosen sections.** (F17)
- Store: `profiles` (`001:17`), `work_experiences` (`001:30`), `educations` (`001:41`), `skills` (`001:51`).
- Code: `app/api/profile/import/route.ts:85`. It replaces the chosen sections (delete then insert, `:164-177`, `:194-206`, `:223-232`).

## Chain 4 · Send from Gmail (P1; the send screen is owned by 04-reach)

**S25 `[H]` Approve one send.** (F5) Code: Missing.

**S26 `[C]` Send through Gmail and log it.** (F5) Requires the `gmail.send` scope from S2. Paused while S8 shows "Needs reconnect". Code: Missing. `[ENHANCEMENT - F5]`

## Recipe summary

| Step | Type | Engine | Macro step |
|---|---|---|---|
| S1 Choose permissions | H | Connected accounts screen | D1 side chain |
| S2 OAuth with chosen scopes | C | Google OAuth, `lib/google/calendar-client.ts` | D1 side chain |
| S3 Choose busy calendars | H | Calendar picker | D1 side chain |
| S4 Sync busy blocks | C | Free/busy, push channels, poll | D1 |
| S5 Compute slots | C | Slots route | D1 |
| S6 Create event + Meet link | C | Calendar API with conference | D1 |
| S7 Two-way edits | C | Calendar API, push | D1 |
| S8 Connection health | C | Status, banner, Resend | D1 side chain |
| S9 Disconnect choice | H | Confirm sheet | D1 side chain |
| S10 Revoke and delete | C | Disconnect route | D1 side chain |
| S11 Recording eligibility | C | SQL `check_recording_eligibility` | D3 |
| S12 Answer recording question | H | Booking page, session card | D3 |
| S13 Remind, default to no | C | Reminders cron | D3 |
| S14 Bot joins and announces | C | Meeting-bot provider | D4 |
| S15 Anyone stops recording | H | Meet chat, session card | D4 |
| S16 Save transcript, keep option | C | Provider webhook, storage | E1 |
| S17 Transcript to AI notes | A | `gpt-4o-mini`, transcript summariser | E1 |
| S18 Review and confirm notes | H | Owned by 01 | E2 |
| S19 Retention purge | C | Cron | E1 |
| S20 Start import | H | Profile page | B1 / B5 |
| S21 Fetch source | C | LinkedIn OAuth, Apify, Firecrawl, CV text | B1 / B5 |
| S22 Parse profile text | A | `gpt-4o-mini`, profile builder | B1 / B5 |
| S23 Review sections | H | Import review sheet | B1 / B5 |
| S24 Save sections | C | Import route | B1 / B5 |
| S25 Approve a send | H | Owned by 04 | Reach side chain |
| S26 Send from Gmail | C | Gmail API | Reach side chain |

**Count: 9 `[H]` steps (S1, S3, S9, S12, S15, S18, S20, S23, S25), 2 `[A]` steps (S17, S22), 15 `[C]` steps.** The model only writes notes from a consented transcript and reads free-text profiles. Consent, age, sync, scheduling, stopping and deletion are all code.
