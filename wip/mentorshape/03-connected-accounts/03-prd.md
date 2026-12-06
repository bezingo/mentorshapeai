# 03 · PRD: Connected accounts and Meet notetaker

> Sub-feature 03 of the [mentorshape umbrella](../03-prd.md). Source: [PRD-03 on HaveTML](https://havetml.com/f/dQYnQedXe5) (19 Oct 2026, draft). Flows 181–185, 189–194 (and 195 as Later) from [Flows and features](https://havetml.com/f/cDa8F9TBuq).
> Requirement IDs are renumbered `F1…F17` in source order. The "Was" column keeps the source ID. The source used `N1…N8` for notetaker requirements; those are now `F8…F15`, so they no longer collide with the system N-IDs.
> Code anchors: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`. Migrations are `supabase/migrations/NNN:line`.

## 1. Summary

People work from their own accounts. A mentor or mentee connects Google once, with a switch per permission. Bookings then avoid their busy times, land in both calendars with a Google Meet link, and stay in sync when either side moves them. A named bot, "mentorshape notetaker", joins the Meet only when everyone on the call has agreed and nobody is under 18. Anyone can stop it at once. Its transcript feeds the AI notes (macro step E1). Without a recording, typed notes always work. A person can also import their LinkedIn profile or CV and review every field before it is saved.

## 2. Goals

From the source PRD. All targets are hypotheses.

| Goal | Metric | Target |
|---|---|---|
| Mentors connect their calendar | Mentors with Google connected before their first booking | 80% `[ASSUMPTION - source PRD hypothesis; reset after 4 weeks of beta data]` |
| No double bookings | Bookings that clash with a busy time in Google | Under 0.5% |
| Notes from real conversations | Sessions with full consent where the notetaker produced a transcript | 90% |
| Trust | Sessions where someone removed the bot or reported it | Under 3% |

## 3. Scope note

- LinkedIn **connection for sending** (flow 186) and LinkedIn messages (187) belong to [04-reach](../04-reach/). The source PRD says so.
- LinkedIn and CV **profile import** (flows 19, 96) has no requirement in the source PRD-03. The umbrella PRD scopes "LinkedIn import" into this sub-feature, so it is carried here as F17. `[ASSUMPTION - the user must confirm that 03 owns profile import and not 01 onboarding; see README Open items]`
- The AI notes prompt for **typed notes** is owned by [01-core-loop](../01-core-loop/). This slice owns the **transcript** variant of E1 and shares the golden set `gs-session-notes-v1` with 01.
- Gmail send (F5) is the channel that [04-reach](../04-reach/) and follow-up emails use. This slice owns the permission and the connection. 04 owns the send screen.

## 4. Users

See [../01-icp.md](../01-icp.md). Prototype readers: **Mentor** (Sara, paid mentor, side 3b) and **Mentee** (Omar, BBA 2027, side 2). One edge flow uses Layla, a 17-year-old first-year student, to show the under-18 rule.

## 5. Requirements

Priority: P0 = launch blocker, P1 = launch if ready, P2 = after launch.

### 5.1 Functional

| ID | Was | Requirement | Flows | P | Acceptance | Code today |
|---|---|---|---|---|---|---|
| F1 | G1 | A person MUST see a mentorshape screen with a switch per permission before Google's own consent screen. mentorshape MUST request only the scopes for switched-on permissions. Later permissions MUST use incremental consent. | 181 | P0 | The Google URL carries only the switched-on scopes. Turning on Gmail later asks only for Gmail. Granted scopes are stored and shown. | **Partial.** OAuth works with a fixed read-only scope set (`lib/google/calendar-client.ts:19-22`, `:48`). `include_granted_scopes: true` is already set (`:56`). No permission screen. Connect lives only on the mentor availability page (`app/dashboard/mentor/availability/page.tsx:21`) and mentor onboarding. |
| F2 | G2 | Two-way sync. mentorshape MUST read busy times across the calendars the person chooses, and MUST write session events. A move or delete made in Google MUST show in mentorshape within 2 minutes. | 182 | P0 | A test event added in Google removes the slot within 2 minutes. A session moved in Google shows the new time on the session card within 2 minutes. | **Partial.** Busy blocks sync from one calendar (`lib/google/calendar-client.ts:193`) on connect, on manual sync (`app/api/mentor/calendar/sync/route.ts:18`) and by push (`app/api/mentor/calendar/webhook/route.ts:25`). It reads full events with `events.list` and stores titles (`015:89`). One calendar only (`015:37`). Push channels renew only on manual sync (`app/api/mentor/calendar/sync/route.ts:148`). No write. |
| F3 | G3 | A person MUST be able to create, edit, reschedule and cancel session events and invite guests from mentorshape. Google MUST email the guests. mentorshape MUST show "Synced" with a timestamp. | 183 | P0 | Booking, rescheduling and cancelling each change the Google event. Both people receive Google's own email. The session card shows "Synced 18:02". | **Missing.** TODO at `app/api/collaborations/[id]/focuses/route.ts:468` and `app/api/focuses/[id]/route.ts:434`. |
| F4 | G4 | Every booking MUST get its own Google Meet link, created with the event. | 184 | P0 | The link shows in the confirmation, on the session card and in both calendar invites. | **Missing.** Only Zoom links are created (`app/api/collaborations/[id]/focuses/route.ts:435`). |
| F5 | G5 | A person MAY send email from their own Gmail (follow-ups, Reach) only after an approve action. | 185 | P1 | The email lands in the sender's Sent folder. Nothing sends without an approve action. | **Missing.** No Gmail scope, no send code. |
| F6 | G6 | Connection health. Each account MUST show a status. A token error MUST show within one sync cycle, with a reconnect prompt. The person MUST be emailed once. Sending MUST pause itself. | 189 | P0 | Revoking access in Google shows "Reconnect Google" within one sync cycle, and exactly one email is sent. Gmail sends queue instead of failing. | **Partial.** A failed refresh returns `null` and logs only (`lib/google/calendar-client.ts:150-158`). Manual sync returns `CALENDAR_AUTH_FAILED` (`app/api/mentor/calendar/sync/route.ts:50`). No status field, banner or email. |
| F7 | G7 | Disconnect MUST revoke tokens and stop sync at once. "Delete my synced data" MUST clear stored copies of calendar data. Sessions already booked stay in Google. | 190 | P0 | After disconnect the account shows "Not connected", no webhook is processed for it, and busy blocks are gone. The person is told booked sessions stay in their calendar but will no longer update. | **Partial.** Disconnect revokes, stops the push channel and deletes busy blocks and the connection (`app/api/mentor/calendar/disconnect/route.ts:16`, `:46`, `:55`, `:63`). No "keep or delete" choice and no message about booked sessions. |
| F8 | N1 | Consent at booking. Each person MUST say yes or no to recording. The choice MUST show on the session card. No recording unless everyone agreed. A guest MAY opt in on the booking page. | 192, 71 | P0 | The session card shows each person's choice. One "no" or one "no answer" means no bot. | **Partial.** API and table exist (`app/api/focuses/[id]/consent/route.ts:87`, `029:10`). No UI. Eligibility covers mentor and mentee only, not guests (`029:166`). |
| F9 | N2 | Before the call, mentorshape MUST remind whoever has not answered. No answer by start time MUST mean no bot. The call goes ahead and typed notes stay available. | 192 | P0 | A participant with no answer gets one reminder. At start time their consent counts as "no", and the session card offers typed notes. | **Missing.** The reminder queue exists (`030:19`, trigger `030:156`) but has no consent reminder type, and the reminders cron is not scheduled (`app/api/cron/reminders/route.ts:6`). |
| F10 | N3 | The bot MUST join at start time from the calendar, or on demand with the link. It MUST be named "mentorshape notetaker" and join within 60 seconds of start. | 191 | P0 | In a test call with full consent the bot appears within 60 seconds under that name. Without full consent it never joins. | **Missing.** No meeting-bot provider. Zoom recording is forced off (`lib/zoom/client.ts:303`, `app/api/collaborations/[id]/focuses/route.ts:441`). |
| F11 | N4 | The bot MUST announce itself in the meeting chat with who agreed and how to stop it. Typing "stop recording" or removing the bot MUST end recording at once. | 192 | P0 | The chat message names both people and the stop command. Either stop path ends recording, and the session card shows "Stopped by Omar 18:14". | **Missing.** |
| F12 | N5 | A live transcript MAY be visible only to the two people, with speaker labels and "mark a moment". English and Arabic are detected. | 193 | P1 | Only the two participants can open it. Speaker labels are correct in a mixed Arabic and English test call. | **Missing.** |
| F13 | N6 | After the call, mentorshape MUST save the transcript (and the recording if kept), then write AI notes, then start the retention clock. | 194 | P0 | Notes are ready within 5 minutes of the call ending. Deletion follows the person's retention setting. | **Partial.** The Zoom webhook stores recording and transcript URLs (`app/api/webhooks/zoom/route.ts:205-206`), but the AI notes are TODOs (`:125`, `:213`). The summariser exists (`lib/ai/transcript-summarizer.ts:349`) but takes the transcript from the request body (`app/api/focuses/[id]/summary/generate/route.ts:114`) and never checks consent. No retention purge. |
| F14 | N7 | Keep options: notes only, notes and transcript, or also video. Default: notes and transcript, video off. | 105 | P1 | Choosing "notes only" deletes the transcript once the notes are confirmed. Video is never stored unless chosen. | **Missing.** |
| F15 | N8 | Zoom and Microsoft Teams, with the same consent rules. | 195 | P2 | Same as F8–F11 on Zoom and Teams. | **Partial.** Zoom meetings can be created (`lib/zoom/client.ts:286`) with recording off. No Teams. |
| F16 | Under-18 and school rules | No notetaker on any session where either person is under 18. Notes for those sessions MUST be typed or dictated by the person, never from a recording. The recording option MUST be hidden, not just disabled. | 192, 78 | P0 | For a session with a minor, no consent question appears, the session card says "Typed notes", and the bot cannot be started by any route. | **Partial.** `check_recording_eligibility` blocks minors (`029:196`). The consent route rejects minors (`app/api/focuses/[id]/consent/route.ts:143`). The trigger keeps `has_minor_participant` current (`029:254`). An unknown date of birth counts as an adult (`029:153-154`, `029:196`). `[ENHANCEMENT - F16]` |
| F17 | none in PRD-03 (flows 19, 96; umbrella scope) | A person MAY import their profile from LinkedIn or a CV. Every imported field MUST be shown for review, and nothing is saved until the person confirms which sections to keep. | 19, 96 | P1 `[ASSUMPTION - priority set from flow 19 being MVP; the user must confirm]` | Imported name, headline, bio, roles, education and skills appear in a review sheet with a checkbox per section. Cancel saves nothing. | **Partial.** Review and save exist (`components/profile/import-review-modal.tsx:63`, `app/api/profile/import/route.ts:85`). The UI imports by LinkedIn URL through Apify (`components/profile/profile-import-section.tsx:66`) and by CV through the LLM parser (`app/api/profile/parse-cv/route.ts:26`). The LinkedIn OAuth callback exists (`app/api/auth/linkedin/callback/route.ts:21`) but nothing in the UI starts it. |

### 5.2 Non-functional

System requirements apply as written in [../03-prd.md §5.2](../03-prd.md). The ones that bite hardest here are N1 (privacy boundary: the org never sees transcripts), N2 (recording consent), N3 (no training on notes), N4 (minor safety), N5 (language), N7 (idempotent webhooks), N8 (retention) and N9 (public webhook routes).

Slice-specific requirements:

| ID | Requirement | Acceptance |
|---|---|---|
| N3.1 | **Least privilege.** Busy times MUST be read with free/busy only. mentorshape MUST NOT read or store event titles, attendees or descriptions of events it did not create. | `calendar_busy_blocks` has no title column. No `events.list` call on a person's own calendars except for events mentorshape created. |
| N3.2 | **Token safety.** OAuth tokens MUST be encrypted at rest (as today, `lib/crypto/tokens.ts:121`) and MUST never reach the browser. | A code search finds no token in any client response. |
| N3.3 | **Consent is checked at every start.** The bot MUST re-run the eligibility check at join time and on every consent change. A revoke or a "stop recording" MUST end recording within 10 seconds. `[ASSUMPTION - 10 seconds is a product placeholder for "at once"; confirm with the bot provider's stop latency]` | A test that revokes consent mid-call shows the bot gone and `recording_ended_at` set within 10 seconds. |
| N3.4 | **Unknown age counts as under 18 for recording.** If any participant's date of birth is missing, recording MUST be unavailable. | A session with a participant who has no date of birth shows no consent question. |
| N3.5 | **One Google event per session.** Replayed bookings, retries or webhooks MUST NOT create a second event or a second Meet link. | Replaying the booking request twice leaves one event with one link. |
| N3.6 | **Sync freshness.** Push channels MUST be renewed before they expire (Google's maximum is 7 days, `lib/google/calendar-webhooks.ts:16`). A poll MUST run as a fallback. | No connected account has an expired channel. A change made in Google while push is down still shows within one poll cycle. |
| N3.7 | **Verified webhooks.** The Google push route MUST check the channel token. The bot provider's webhook MUST check its signature. Both routes MUST be public (system N9). | A request with a wrong channel token or signature changes nothing. |
| N3.8 | **Time.** Store every time in UTC. Render in the viewer's time zone (`profiles.timezone`, `004:12`, else the browser). All-day events MUST use the calendar's own time zone, not UTC midnight. | An all-day event on 9 Dec in Asia/Dubai blocks 9 Dec 00:00–24:00 Dubai time, not 04:00 to 04:00. Today `lib/google/calendar-client.ts:241-246` converts to UTC midnight. |
| N3.9 | **Legal gate.** The notetaker MUST NOT ship before a legal review of UAE data protection law and GDPR recording rules. | A signed legal note is linked in the release checklist. |
| N3.10 | **Storage.** Transcripts and recordings MUST be encrypted at rest, in the chosen hosting region. | `[ASSUMPTION - region is [REGION]; the user must decide before the first data-sharing agreement]` |

### 5.3 Dependencies and config

| Item | Use | Status |
|---|---|---|
| Google Cloud OAuth client (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) | Calendar, Meet, Gmail | In use for read-only Calendar (`lib/google/calendar-client.ts:12-13`) |
| Google scopes | Free/busy, calendar list, events write, Gmail send | `[ASSUMPTION - target set is calendar.freebusy, calendar.calendarlist.readonly, calendar.events (or a narrower owned-events scope if Google offers it to this app) and gmail.send; confirm with engineering and Google's verification rules]` |
| Google app verification | Sensitive scopes (events write, Gmail send) need verification | Not started. Restricted scopes (reading Gmail) are out of scope. |
| `ENCRYPTION_KEY` | Token encryption | In use (`lib/crypto/tokens.ts:50`) |
| Meeting-bot provider (Recall.ai or other) | Bot joins Meet, records, transcribes, webhooks | Undecided. Open question. Price per recorded hour is `[PRICE]`. |
| LinkedIn OAuth app (`NEXT_PUBLIC_LINKEDIN_CLIENT_ID`) | Profile import | Callback exists (`lib/linkedin.ts:77`) |
| Apify, Firecrawl | LinkedIn URL scraping for import | In use (`lib/apify.ts:81`, `lib/firecrawl.ts:6`). Keep or drop is an open question. |
| OpenAI `gpt-4o-mini` | Transcript notes, profile parsing | In use |
| Vercel crons | Push channel renewal, consent reminders, bot scheduling, retention purge | None of these is scheduled (`vercel.json`) |

## 6. Data

See [04-4f.md §File](04-4f.md#file-where-data-is-saved).

### 6.1 Connector checks

This slice lands external data, so the checks from the PCP guide §8 apply, adapted to this stack.

**0. Registry check.** Not applicable: direct API integrations, no Airbyte in this stack. Every source below is called from Next.js route handlers.

| Source | Connector kind | Why this kind |
|---|---|---|
| Google Calendar (busy times, calendar list) | Direct API (OAuth 2.0, `googleapis`) plus webhook (push channels, `events.watch`) with a poll fallback | Per-user OAuth data with low volume. Push gives the 2-minute freshness F2 needs. Code exists (`lib/google/calendar-client.ts`, `lib/google/calendar-webhooks.ts:35`). |
| Google Calendar (session events) | Direct API, write | mentorshape creates and owns these events. Google emails the guests. |
| Google Meet | Direct API, through Calendar | There is no separate call: a Meet link is created by adding a conference request when the event is created. |
| Gmail | Direct API, send only | One message per approved send. Reading replies would need a restricted scope, which is out of scope. |
| Meeting-bot provider | Vendor API plus webhook | The bot joins with the link. Transcript and status arrive by webhook. Provider undecided. |
| LinkedIn | OAuth (OpenID Connect `userinfo`), one-time pull. Today also Apify and Firecrawl scrapers. | Import happens once, on request. No token is stored. |
| CV upload | File upload, parsed by the LLM | No external system |

**0.5. Live API check.** `[ASSUMPTION - live read-only call not yet run; run with a test Google Workspace account before build]`. The PCP author cannot make real calls with the user's keys. Run these read-only calls with a test Google Workspace account, a test consumer Gmail account and a test LinkedIn account. Record what returned, what was refused and the date here.

| # | Call | What to confirm |
|---|---|---|
| 1 | `GET https://oauth2.googleapis.com/tokeninfo?access_token=…` | The `scope` field lists only the switched-on scopes (F1). |
| 2 | Calendar `calendarList.list` (`GET /calendar/v3/users/me/calendarList`) with `calendar.calendarlist.readonly` | Returns the calendars to choose from, with `id`, `summary`, `primary`, `timeZone`, `accessRole` (F2, N3.8). |
| 3 | Calendar `freebusy.query` (`POST /calendar/v3/freeBusy`) for 2 chosen calendars, 14 days, `timeZone: Asia/Dubai` | Returns `calendars.{id}.busy[]` with `start` and `end` only, no titles (N3.1). Check an all-day event and a declined event. |
| 4 | Calendar `events.get` on an event created by hand in the test account with a Meet link | Shape of `hangoutLink` and `conferenceData.entryPoints`, `etag`, `updated` (F3, F4). |
| 5 | Calendar `settings.get` for `timezone` | The calendar's own time zone, for all-day events (N3.8). |
| 6 | LinkedIn `GET https://api.linkedin.com/v2/userinfo` with `openid profile email` | Returns `sub`, `name`, `given_name`, `family_name`, `picture`, `email`, `email_verified`, `locale`. Confirm `GET /v2/me` with headline is refused (403) for this app, as the code expects (`lib/linkedin.ts:130`). |
| 7 | Meeting-bot provider: list bots (read-only) with a test key | Auth works. Note webhook event names for "joined", "removed", "transcript ready". |
| 8 | Not read-only, run only in the test account: create one event with a conference request; register one push channel; send one Gmail message to a team inbox | Meet link appears on the event and in the invite; push notification arrives at the webhook; message lands in Sent. Also confirm whether the host must admit the bot in Meet for consumer and Workspace accounts. `[ASSUMPTION - the source PRD says the bot joins without host permission; verify]` |

**Data design.** One row per data item. None of these is exposed through MCP in the MVP (the MCP connector is a system anti-objective).

| Data item | Source field | Raw or pre-aggregated | Source grain | Target store | MCP exposure | Combines with |
|---|---|---|---|---|---|---|
| Busy blocks | `freeBusy.calendars.{id}.busy[].start`, `.end` | Raw | One interval per busy period per chosen calendar | `calendar_busy_blocks` (`015:83`), without `summary` `[ENHANCEMENT - F2]` | None in MVP | `mentor_availability` (`015:59`) to compute bookable slots |
| Chosen calendars | `calendarList.items[].id`, `.summary`, `.timeZone`, `.primary` | Raw | One row per calendar | `calendar_connections` (`015:30`), new list of chosen calendar IDs `[ENHANCEMENT - F2]` | None in MVP | Busy blocks |
| Session event | `events.id`, `.etag`, `.updated`, `.start`, `.end`, `.status`, `.attendees[].responseStatus` | Raw | One event per session | `focuses` (`017:60`), new Google event fields `[ENHANCEMENT - F3]` | None in MVP | `focuses.scheduled_at`, reminders (`030:19`) |
| Meet link | `events.hangoutLink`, `.conferenceData.conferenceId` | Raw | One per session | `focuses.meeting_url`, `meeting_id`, `meeting_provider = google_meet` (`017:60`) | None in MVP | Session card, reminders, bot join |
| Google change notification | Push headers `X-Goog-Channel-ID`, `X-Goog-Resource-State` | Raw signal, no payload | One per change batch | None. It triggers a re-read (`app/api/mentor/calendar/webhook/route.ts:25`) | None | Busy blocks, session event |
| Bot status | Provider events: joined, recording started, stopped, removed, left | Raw | One per state change | New notetaker run store `[ENHANCEMENT - F10]` | None in MVP | `focus_recording_consents` (`029:10`) |
| Transcript | Provider transcript segments: speaker, start, end, text, language | Raw | One segment per utterance | New transcript store, encrypted, with `expires_at` `[ENHANCEMENT - F13]` | None in MVP | `focus_notes` (`029:78`) and agenda (`017:97`) as context for E1 |
| Recording (video or audio) | Provider media file | Raw | One file per session | Storage, only if "also video" is chosen `[ENHANCEMENT - F14]` | None | Transcript |
| AI notes | Output of E1 | Derived by the LLM | One per session per reader language | `focus_summaries` (`017:124`) | None in MVP | `action_items` (`017:152`) after confirm |
| LinkedIn profile fields | `userinfo.name`, `.picture`, `.email`, `.locale`; Apify fields for headline, positions, education, skills | Raw, then reviewed | One person | `profiles` (`001:17`), `work_experiences` (`001:30`), `educations` (`001:41`), `skills` (`001:51`) after confirm | None | CV-parsed fields |
| CV text | Uploaded file text | Raw, then parsed by the LLM | One document | Not stored. Parsed fields go to the same tables after confirm. | None | LinkedIn fields |
| Gmail sent message | `messages.send` response `id`, `threadId` | Raw | One per send | New send log `[ENHANCEMENT - F5]` (shared with 04) | None | Reach messages (04) |

### 6.2 Periods

Every item in §6.1 is **not a metric; event-level data**. It is stored per event, per interval or per segment, never summed by day, week or month.

| Item | Sync lag | Unfinished period |
|---|---|---|
| Busy blocks | Within 2 minutes by push (F2). Poll fallback every 15 minutes `[ASSUMPTION - confirm the poll interval against Google quota]`. Window: next 14 days today (`app/api/mentor/calendar/sync/route.ts:8`). | Not applicable |
| Session event and Meet link | Synchronous at booking. Google-side edits within 2 minutes. | Not applicable |
| Bot status | Seconds, by webhook | Not applicable |
| Transcript | Provider processing time after the call. AI notes within 5 minutes of the call ending (F13). | A session whose notes are not ready shows "Notes are still being written". |
| LinkedIn and CV fields | One-time, on request | Not applicable |

**Time-zone rule.** Store every time in UTC (`timestamptz`). Render in the viewer's time zone. All-day events use the calendar's own time zone (N3.8). For any streak-related read (01·F30: "one session a week", "notes confirmed within 24 hours"), the week starts **Monday 00:00 Asia/Dubai**, and a session counts in the week of its `scheduled_at` in Asia/Dubai.

**Slice metrics derived from this data** (for §9). Each is a **ratio**: sum the numerator and the denominator over the period, then divide. Never average daily rates.

| Metric | Numerator | Denominator |
|---|---|---|
| Calendar-ready booking rate (MTM) | Sessions calendar-ready within 2 minutes of booking | Sessions booked |
| Clash rate | Bookings that overlap a busy block at booking time | Bookings |
| Connect-before-first-booking | Mentors connected before their first booking | Mentors with a first booking in the period |
| Transcript rate | Fully consented sessions with a transcript | Fully consented sessions held |
| Trust rate | Sessions where the bot was removed by a participant or reported | Sessions where the bot joined |

Weekly cadence uses Monday to Sunday in Asia/Dubai. Monthly uses calendar months in Asia/Dubai. A period that has not ended shows "so far" next to the number.

## 7. UX

Prototype: [05-prototype/index.html](05-prototype/index.html), flows in [05-prototype/README.md](05-prototype/README.md).

Key surfaces:
- **Connected accounts** (in Settings, for every role): Google, LinkedIn, Zoom (Later). Status, scopes, last sync, reconnect, disconnect.
- **Session card**: Meet link, "Synced" with a time, each person's recording choice, notetaker status.
- **The Meet call**: the bot's chat announcement and the stop path.

Existing static designs on HaveTML: [Connected accounts · web](https://havetml.com/f/jdyh3j5kHE), [Connect Google + LinkedIn · mobile](https://havetml.com/f/nySnmBtR2D), [Calendar + events · web](https://havetml.com/f/TNaGeJx9ha), [Notetaker in Google Meet · web](https://havetml.com/f/2szp4RyDqb), [Notetaker consent + transcript · mobile](https://havetml.com/f/6Xgr5myw6u), [Send from Gmail + LinkedIn · web](https://havetml.com/f/sYVURbQCQ5), [Call room + consent · web](https://havetml.com/f/npBuaRGWyc).

## 8. Edge cases

| Case | Expected behaviour |
|---|---|
| One participant says no to recording | No bot. The session card shows "Typed notes" for both. Nobody sees who said no beyond "Not everyone agreed to recording". `[ASSUMPTION - hiding who declined protects the person who said no; the user must confirm]` |
| A participant has not answered by start time | Their answer counts as no. The call goes ahead without the bot (F9). |
| A participant is under 18 | The recording option is hidden at booking and on the session card. Notes are typed (F16). |
| A participant's date of birth is missing | Treated as under 18 for recording (N3.4). The person can add their date of birth in their profile. |
| Someone revokes consent during the call | The bot stops recording and leaves within 10 seconds (N3.3). The part already transcribed is kept for notes only if everyone still agrees `[ASSUMPTION - the user must decide whether a mid-call revoke deletes the partial transcript; see Open items]`. |
| Someone types "stop recording" in the Meet chat | Recording ends at once. The bot posts "Recording stopped by Omar" and leaves (F11). |
| A third person joins the Meet who did not consent | The bot pauses recording and posts in chat that a new participant has not agreed. `[ASSUMPTION - the user must confirm pause-and-ask over leave]` |
| The bot provider is down | The call goes ahead. The session card says "Notetaker unavailable, use typed notes". The join is retried once within the first 5 minutes. |
| The mentor's Google token expires or is revoked | "Reconnect Google" banner within one sync cycle. One email to the person. Gmail sends pause (F6). Whether slots keep showing from the last busy data is an open question. |
| The person moves the session in Google Calendar | The session card shows the new time within 2 minutes. The other person is told by Google's own email. |
| The person deletes the session event in Google | The session shows "Removed from Google Calendar" with "Cancel session" and "Put it back" choices. mentorshape does not cancel on its own. `[ASSUMPTION - the user must confirm]` |
| A busy time appears that overlaps an already booked session | The booked session stays. The mentor sees "Clash with your calendar" on the session card. |
| An all-day event in Asia/Dubai | Blocks the whole Dubai day (N3.8). |
| The mentor has not connected Google | Slots use availability rules only. Who hosts the event and the Meet link is an open question. |
| Disconnect Google | Tokens revoked, sync stops, busy blocks deleted. Booked sessions stay in both calendars but no longer update from mentorshape. The person is told this before confirming. |
| "Delete my synced data" | Busy blocks and stored event copies are deleted. Sessions themselves (in mentorshape) remain. |
| The same booking request arrives twice | One Google event, one Meet link (N3.5). |
| LinkedIn import returns only the name | The review sheet shows what was found and says "We could only read your name and photo. Add the rest by hand or upload a CV." |
| A CV is in Arabic | Parsed fields keep the original language. The review sheet is in the reader's UI language. |
| Mixed Arabic and English call | The transcript keeps both languages. Notes are written in each reader's language (system N5). Arabic quality is tested before launch (05·L10). |

## 9. Metric That Matters and eval

### 9.1 Metric That Matters

**Calendar-ready booking rate.** The share of booked sessions that, within 2 minutes of booking, have an event in both people's calendars with a working Meet link and no clash with a busy block.

Why this one: the calendar and Meet part (F1–F4, F6, F7) ships first, with the PRD-01 closed beta. If sessions do not land cleanly in calendars, pairs do not meet, and the system metric (loop completion, [../03-prd.md §9.1](../03-prd.md)) cannot move.

| Gate | Threshold | When measured |
|---|---|---|
| Phase 0 · Internal | 10 of 10 internal test bookings calendar-ready | End of phase 0 |
| Phase 1 · Closed beta | **≥ 98%** of bookings `[ASSUMPTION - starting hypothesis; reset after 4 weeks of beta data]` | Weekly |
| Clash rate | **< 0.5%** of bookings (source PRD) | Weekly |
| Mentors connected before first booking | **≥ 80%** (source PRD) | Weekly |

### 9.2 Notetaker gates (release 2, adults only, after legal review)

| Gate | Threshold | Kind |
|---|---|---|
| Recordings without full consent | **0**. One case stops the notetaker for everyone until fixed. | Hard gate |
| Recordings of a session with a participant under 18 or with unknown age | **0**. Same rule. | Hard gate |
| Stop latency (revoke or "stop recording" to recording ended) | **≤ 10 seconds** in 20 of 20 test calls | Gate |
| Bot joins within 60 seconds of start, with full consent | **≥ 95%** of test calls `[ASSUMPTION - provider dependent]` | Gate |
| Fully consented sessions with a transcript | **≥ 90%** (source PRD) | Weekly |
| Sessions where someone removed or reported the bot | **< 3%** (source PRD) | Weekly |
| Notes ready within 5 minutes of the call ending | **≥ 95%** | Weekly |

### 9.3 Events

From the source PRD, logged with `role`, `source` and `platform` (system N6): `google_connected`, `scope_granted` (per scope), `calendar_synced`, `event_created`, `event_updated`, `meet_link_created`, `consent_given`, `consent_declined`, `bot_joined`, `bot_removed`, `recording_stopped`, `transcript_ready`, `notes_ready`, `connection_error`, `disconnected`. Added for F17: `profile_import_started`, `profile_import_saved`.

### 9.4 Eval per `[A]` step

| Step | Golden set | Gate |
|---|---|---|
| S17 Transcript to AI notes (macro E1) | **`gs-session-notes-v1`**, shared with 01. This slice owns the 20 transcript cases (at least 6 EN, 6 AR, 6 mixed AR and EN), each with hand-written reference notes. 01 owns the 20 typed-note cases. | Same as the umbrella: step recall ≥ 0.85; owner assignment accuracy ≥ 0.90; invented decisions or steps ≤ 2%. Added here: notes are in the reader's language in 100% of cases; 0 notes produced from a session without full consent (checked by the code gate, not the model). |
| S22 Profile text to profile fields | **`gs-profile-import-v1`** (new; the umbrella §9.4 should add it): 20 CVs and 20 LinkedIn profile texts, half EN and half AR, with reviewer-approved fields | 0 invented employers, schools, dates or skills; field recall ≥ 0.90 on roles and education; dates in `YYYY-MM` in ≥ 95% of present dates. |

## 10. Objectives and anti-objectives

**This milestone IS**

- Google Calendar and Meet for every booking (F1–F4, F6, F7), shipped with PRD-01's closed beta.
- A consent-first notetaker for adults only (F8–F11, F13, F16), after a legal review.
- A typed-notes path that always works, whatever happens with consent or the bot.
- Review-before-save profile import (F17), if the user confirms it belongs here.

**This milestone is deliberately NOT**

| Not building | Why |
|---|---|
| An in-app video room | Building and running video is a product we do not need to own. Plan v0.3 chose "Calendar + Meet/Zoom". |
| Recording anyone under 18, or anyone whose age is unknown | Safeguarding (system N2, N4). Notes for minors are typed. |
| Recording any meeting that is not a mentorshape session | The bot only joins events mentorshape created. Joining other meetings would break trust and consent. |
| Reading a person's other emails or calendar event details | Busy times are all booking needs (N3.1). Reading more widens the privacy risk for no product gain. |
| Reading Gmail replies | It needs a restricted Gmail scope, Google's app verification and a third-party security assessment. That is weeks of work. V1 sends only. |
| Zoom and Microsoft Teams notetaker in the MVP | Flow 195 is Later. One meeting platform keeps consent and testing tractable. |
| Video recording by default | Cost per recorded hour and privacy. Default is notes and transcript. |
| LinkedIn messages, invites or a LinkedIn sending connection | Owned by 04-reach, after a legal review. LinkedIn's terms restrict automated messaging. |
| Storing a LinkedIn token for ongoing sync | Import is one-time and on request. A stored token is risk with no use. |
| Using transcripts or notes to train models | System N3. |
