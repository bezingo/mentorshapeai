# 05 · Prototype: Connected accounts and Meet notetaker

One self-contained HTML file: [index.html](index.html). Inline CSS and JS, no network loads. Colours, type sizes and radii come from the [design tokens](https://havetml.com/f/BuURtMjEs9). Blush is used only for mentorshape AI output and the notetaker. Ember is used only for "Book session". Times are Asia/Dubai.

Readers: **Mentor** (Sara Al Mansoori) and **Mentee** (Omar Haddad). Flow 8 switches the mentee to Layla Al Ali (17) to show the under-18 rule. Switch reader with the toggle at the top right. Open the **"Try these flows"** box at the top of the page: each button resets the mock data, sets the reader and opens the start screen. A dark bar under the box says what to do next.

Dashed buttons labelled "Simulate" and "Fast-forward" are mock controls. They stand in for things that happen outside mentorshape (a change in Google Calendar, the clock reaching start time).

## Screens

| Screen | What it shows | Requirements |
|---|---|---|
| Connected accounts | Google, LinkedIn, Zoom and Teams (Later); status, granted permissions, last sync, Reconnect, Disconnect; empty state | F1, F6, F7, F15 (label only) |
| Permission screen | One switch per permission, Gmail off by default and labelled "Later release" | F1, F5 (switch only) |
| Google consent (mock) | Only the switched-on scopes. On reconnect, only the scopes granted before. | F1, F6 |
| Choose calendars | Tick which calendars make you busy | F2 |
| Availability | Week grid with "Busy" from Google (no titles), all-day event, synced line, "Simulate: add an event in Google", reconnect banner, not-connected banner | F2, F6 |
| Book Sara | Day and slot picker with busy times hidden, the recording question, or the under-18 message instead | F2, F8, F16 |
| Booking confirmation | "Added to both calendars", Meet link, "Synced" time, notes choice | F3, F4, F8 |
| Session card | Meet link, synced time, each person's recording answer, notetaker status, your answer, Reschedule, Cancel, "Simulate: Sara moves it in Google Calendar", "Fast-forward to start time" | F2, F3, F8, F9, F11 |
| Reschedule sheet | Open slots only; the Google event moves too | F3 |
| Meet call (mock) | Tiles, "mentorshape notetaker" tile only with full consent, chat announcement, "stop recording" in chat, "Remove notetaker", End call | F10, F11, F16 |
| AI notes | After-call timeline, keep option, blush AI notes (summary, decisions, steps with owners, open questions), Omar's Arabic version, transcript excerpt, Confirm | F13, F14 |
| Typed notes | Why there is no recording; a notes box; "Turn into steps" | F9, F16 |
| Profile | Import from LinkedIn or a CV; profile fields; empty state | F17 |
| LinkedIn sign-in (mock) | Name, photo, email only | F17 |
| Import review | A checkbox per section with its source; Save selected; Cancel saves nothing | F17 |
| Disconnect sheet | What happens to booked sessions; "Also delete my synced data" | F7 |

## Flows

| Number | Name | Reader | Starts at | Ends when | Covers F-IDs |
|---|---|---|---|---|---|
| 1 | Mentor: connect Google and see busy times | Mentor (Sara) | Connected accounts, nothing connected | Availability shows 7 busy cells from Google and "Synced just now"; optional simulated event adds an 8th | F1, F2, F5 (switch only) |
| 2 | Mentee: book Sara and get a Meet link in both calendars | Mentee (Omar) | Book Sara, Google connected for Sara | Confirmation shows "Added to both calendars", the Meet link and "Synced 18:02" | F2, F3, F4, F8 |
| 3 | Mentor: a session moved in Google, or rescheduled here, stays in step | Mentor (Sara) | Session card, both agreed to recording | Session card shows the new time, the reason, and a new "Synced" time | F2, F3 |
| 4 | Mentee: everyone agrees, the notetaker joins, anyone can stop it | Mentee (Omar) | Session card, Sara agreed, Omar not answered | In the Meet, the notetaker posts "Recording stopped by Omar" and leaves | F8, F10, F11 |
| 5 | Mentor: the transcript becomes AI notes to review | Mentor (Sara) | AI notes screen after a fully consented call | Banner "Confirmed by Sara. Waiting for Omar." | F13, F14 |
| 6 | Edge: Omar says no to recording, typed notes instead | Mentee (Omar) | Session card, Omar not answered | Typed notes screen says "Not everyone agreed to recording" | F8, F9 |
| 7 | Edge: no answer by start time means no notetaker | Mentor (Sara) | Session card, Omar not answered, reminder line shown | Typed notes screen; the session card shows Omar "No answer, counted as no" | F9 |
| 8 | Edge: a participant is under 18, recording is hidden | Mentee (Layla, 17) | Book Sara | Confirmation shows "Typed notes (no recording for under-18 sessions)"; no recording question appeared | F16 |
| 9 | Mentor: import a LinkedIn profile and review before saving | Mentor (Sara) | Profile, empty | Profile shows only the ticked sections; toast "No LinkedIn token was kept". Cancel saves nothing. | F17 |
| 10 | Mentor: disconnect Google and delete synced data | Mentor (Sara) | Connected accounts, Google connected, one booked session | Google shows "Not connected"; toast says booked sessions stay in both calendars | F7 |
| 11 | Edge: Google token expired, reconnect | Mentor (Sara) | Availability with the reconnect banner (Connected accounts shows "Needs reconnect" and "We emailed you once") | Availability shows "Synced with Google just now" and no banner | F6 |

Empty and edge states: "Reset to empty state" in the flows box opens the empty Connected accounts, Sessions and Availability states. The provider-down and "removed in Google" states are not drawn (see below).

## Not drawn

| F-ID | Reason |
|---|---|
| F5 Send from Gmail | Only the permission switch is drawn (flow 1). The approve-and-send screen is owned by [04-reach](../../04-reach/), and the release is P1. |
| F12 Live transcript | P1 and flow 193 is V2. The transcript excerpt on the AI notes screen shows speaker labels and mixed Arabic and English. |
| F15 Zoom and Teams | P2, Later. Shown only as a "Later" row on Connected accounts. |
| F9 consent reminder email | Email content, not a screen. The session card states when the reminder goes and to whom (flows 4, 6, 7). |
| F13 retention purge | Background job. The AI notes screen shows "Retention clock started" and the keep option. |
| Edge cases: bot provider down, event deleted in Google, a third person joins the Meet, mid-call revoke keeping or deleting the partial transcript | The expected behaviour is in [03-prd.md §8](../03-prd.md). Three of them carry open decisions (README Open items), so they are not drawn yet. The typed-notes screen after a stop shows the open-decision tag. |

## Status

Checked on 2026-12-06. Served with `python3 -m http.server 8703` and driven with browser automation. All 11 flows were clicked start to end, and each reached its "Ends when" state, with the flow bar showing "Done". The flow 9 Cancel path saves nothing. No console errors. Layout was checked at 375 px and 1280 px in a same-origin iframe across every screen of every flow: no horizontal overflow. The side navigation turns into a top bar under 860 px. The main window was 1512 px wide, and screenshots were reviewed at that width.
