# 05 · Prototype: University and org pilot (02-org-pilot)

Open [index.html](index.html) in a browser. It is one self-contained file: no network loads, no external fonts or images. Open the **"Try these flows"** box at the top and press a flow. Each flow resets the mock data, sets the reader, opens the start screen and shows a one-line instruction in the lime bar.

Top bar: "Viewing as" switches the reader (Org admin, Mentee, Mentor). EN / AR switches language and direction. "Reset data" restores the default mock state.

Mock context: Dunes University (fictional), domain `dunes.ac.ae`, programme "Final year to first job". Readers from [../03-prd.md §4](../03-prd.md#4-users).

## Screens

| Screen | Reader | What it shows | F-IDs |
|---|---|---|---|
| For universities | Org admin (public) | Pilot shape, pilot request form, confirmation, personal-email flag | F1 |
| Workspace | Org admin | Create form (type has no default), domains with Pending, Not found yet, Verified; DNS TXT or staff-email proof; public-domain refusal; team and roles | F2, F3 |
| Members and invites | Org admin | Data-sharing agreement date, CSV check with row errors, send, Sent / Bounced counts, correct and resend, invite link and QR | F4, N2.6 |
| Verification queue | Org admin | Pending alumni with evidence, select all with evidence, bulk approve, reject with a required reason, empty state | F6 |
| Programmes | Org admin | Empty state, create form (length 1/3/6 months, capacity, eligibility, application), programme card | F9 |
| Matching | Org admin | Ranked pairs with score, reasons by mentorshape AI (blush) or by rules, swap (with At capacity and Declined before), approve one, approve all, send intros with EN and AR preview, held list for under-18 | F10, N2.4 |
| Pairs | Org admin | Status per pair (Intro sent, accepted and waiting, Collab started, Declined and back in pool) and the pool | F10 |
| Dashboard | Org admin | Count tiles by cohort, week-3 stop-rule warning and runbook actions, "What you can see / cannot see", empty state | F12, F13 |
| Members and member row | Org admin | Roster with affiliation and pairing status only | F13, N2.1 |
| Privacy block | Org admin | Block screen when opening notes or messages (403) | F13, N2.2 |
| Term report | Org admin | One-page PDF preview and CSV preview, counts only | F14 |
| Claim affiliation | Mentee, Mentor | Org, kind, programme, year; university email and code; wrong and expired code; evidence path; Verified and Pending states | F5, F6, F7 |
| My OneLink | Mentor | Badge with tick, Pending state, show or hide control | F7 |
| Dunes hub | Mentee (public) | Programmes and a join button, no students listed | F9, F11 |
| Discover | Mentee | Dunes alumni first, "Alumni of Dunes University" filter | F8 |
| My intros | Mentee, Mentor | The other person, badge, reasons in the reader's language, Accept and Decline, waiting, Collab started, declined; empty state | F7, F10 |

## Flows

| Number | Name | Reader | Starts at | Ends when | Covers F-IDs |
|---|---|---|---|---|---|
| 1 | Org admin: request a pilot from the For-universities page | Org admin | For universities, empty form | "Request received" card shows the lead (and the personal-email note if a gmail address was used) | F1 |
| 2 | Org admin: create the workspace and verify the domain | Org admin | Workspace create form, no org yet | `dunes.ac.ae` shows Verified, "Next: import members" is shown; dashboard shows the "No members yet" empty state; gmail.com is refused | F2, F3 |
| 3 | Org admin: import the CSV and fix bounced invites | Org admin | Members and invites, agreement date not yet confirmed | Bounced count drops from 2 to 1 after a corrected email is resent | F4, N2.6 |
| 4 | Mentee: claim an affiliation and verify with a university email code | Mentee | Claim affiliation, step 1 | "You are verified" with the badge "Dunes University · Student · Class of 2027" | F5, F6, F7 |
| 5 | Mentor: claim as alumni without a university email | Mentor | Claim affiliation, step 1 | "Sent to staff" with the badge in Pending, visible only to Hamad | F5, F6, F7 |
| 6 | Org admin: bulk-approve the alumni queue and reject one with a reason | Org admin | Verification queue with 4 pending | 3 Verified, Jake Turner Rejected with the reason shown, queue empty state | F6 |
| 7 | Mentor: see the verified badge on the OneLink and hide it | Mentor | My OneLink, verified | Badge hidden with the note that staff still see the status, then shown again | F7 |
| 8 | Org admin: create a programme, review AI pairs, swap one, approve and send bilingual intros | Org admin | Programmes, empty state | Pairs screen lists 6 pairs as Intro sent, Mariam paired with Fatima | F9, F10 |
| 9 | Mentee: join a programme from the org hub and accept the intro | Mentee | Dunes hub, not joined | Intro shows "You accepted. Waiting for Hamad" | F7 (badge on the intro card), F9, F10, F11 |
| 10 | Mentor: accept the intro so the collab starts | Mentor | My intros, Omar already accepted | "Collab started" with both ticks | F10 |
| 11 | Edge: Mentor: decline the intro, so the pair returns to the pool | Mentor | My intros, Omar already accepted | Mentor sees "You declined"; staff Pairs screen shows "Declined · back in pool" and Omar in the pool | F10 |
| 12 | Org admin: read the dashboard counts and preview the term report | Org admin | Dashboard, week 5 | Term report CSV preview shows one row per cohort with counts only | F12, F13, F14 |
| 13 | Edge: Org admin: try to open a member's notes | Org admin | Members roster | Privacy block screen with "403 · privacy_block_shown" | F13 |
| 14 | Edge: Org admin: under 30% of pairs met by week 3 | Org admin | Dashboard, week 3, low meeting data | Stop-rule warning with 4 runbook actions listed | F12 |
| 15 | Edge: Mentee: wrong code, expired code, then send evidence to staff | Mentee | Claim affiliation, step 3, code already sent | "Sent to staff" Pending state after "Tries left: 4" and "This code has expired" were shown | F6 |
| 16 | Edge: Org admin: mentorshape AI unavailable, approve with reasons by rules | Org admin | Matching, AI down | Pair Omar and Hamad shows Intro sent; the intro preview used reasons by rules | F10 |
| 17 | Mentee: find own alumni first in Discover | Mentee | Discover, filter off | Only Dunes alumni are listed | F8 |
| 18 | Edge: Org admin: under-18 student held until guardian consent | Org admin | Matching, Yousef in the held list | Held list is gone and Yousef appears as a suggested pair with Reem | F10, N2.4 |

Empty and edge states and where they are reached: dashboard "No members yet" (flow 2), programmes "No programmes yet" (flow 8), queue "Queue is clear" (flow 6), intros "No intro yet" (open My intros as Mentee after flow 4), DNS "Not found yet" (flow 2), public domain refused (flow 2), CSV row errors (flow 3), bounced invite (flow 3), wrong and expired code (flow 15), reject reason required (flow 6), At capacity and Declined before in swap (flow 8 swap list, flow 11 then "Suggest pairs for the pool"), AI unavailable (flow 16), under-18 held (flow 18), week-3 warning (flow 14), privacy block (flow 13).

## Not drawn

| F-ID | Why |
|---|---|
| F3 (faculty scope) | The role can be chosen in flow 2 and the table says what faculty see. A faculty member's restricted view is not drawn; it is the same screens with fewer programmes. |
| F15 Assisted setup | P2. Not needed to prove the pilot loop. Existing static screen: [Assisted setup, events, graduate](https://havetml.com/f/j65NHpbgzg). |
| F16 Announcements | P2. AMA listings conflict with the system anti-objective on events (README Open items). |
| F17 Graduate, leave, revoke | P2. Static screen exists at the link above. |
| F18 Org plans and billing | P2. Price is open. Static screen: [Org reports + billing](https://havetml.com/f/6RYgaqfS4w). |

## Status

Checked on 2026-12-06. Served with `python3 -m http.server 8702` and driven with the browser tool at `http://127.0.0.1:8702/index.html`.

- All 18 flows were clicked from start to end state at a 1512 px wide viewport, with the expected end state read back from the page for each one. All passed.
- Layout was checked at **375 px** and **1280 px** by loading the page in same-origin iframes of those widths (the browser tool cannot resize its window) and running every flow's start state, plus Arabic mode for flows 4, 5, 7, 9, 10, 15 and 17. No horizontal overflow and no script errors after one fix (the term report preview overflowed at 375 px; fixed).
- Arabic: member surfaces (claim, hub, Discover, intros, OneLink) and both intro emails switch to Arabic with `dir="rtl"`. Admin screens mirror direction but keep English copy in this prototype; full Arabic copy is owned by 05-arabic-rtl.
- Not checked: screen readers, real devices, dark theme.
