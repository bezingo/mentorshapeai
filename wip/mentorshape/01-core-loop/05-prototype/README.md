# 05 · Prototype: 01-core-loop

Open [index.html](index.html) in a browser. It is one self-contained file: inline CSS and JS, no network loads, no external fonts or images. Colours, type, radii and rules follow the mentorshape [design tokens](https://havetml.com/f/BuURtMjEs9) and [guidelines](https://havetml.com/f/mZDfJ7YyDA): blush only for mentorshape AI, sky for mentors, lime for mentees, one ember action per view.

How to use it:
- The foldable box **"Try these flows"** at the top lists every flow. One click resets the mock data, sets the reader and opens the start screen.
- The lime bar under it says what to do next, in one line. It changes to "Done: …" when the flow reaches its end state.
- Dashed buttons marked "Mock:" stand in for the other person or for time passing (for example "Mock: Sara agrees", "Mock: Skip ahead 72 hours").
- "Viewing as" in the top bar switches the reader without resetting data.
- "Events logged (F33)" at the bottom lists every analytics event the clicks produced, with role, source and platform.

Mock world: Dunes University (fictional), UAE. Now is Thursday 10 December 2026, 09:00 GST (Friday 11 December in flow 9).

## Screens

| Screen | What it shows | F-IDs | Follows HaveTML screen |
|---|---|---|---|
| Landing handle claim | Handle check, taken state with suggestions | F1 | [Website · home](https://havetml.com/f/cxFvTH2nMg) |
| Sign up and magic link | Magic link, Google, Apple, reserved handle, age gate field, terms with recording policy | F1 | [Sign up / sign in · web](https://havetml.com/f/UqChTxbUyX) |
| Role choice | Mentee, mentor, both, reverse mentor | F2 | [Onboarding by role · mobile](https://havetml.com/f/ekQgZHaZen) |
| Goal sharpener | Own words, AI outcome, date, 3 to 5 editable milestones, privacy, model-busy state | F4, F11 | [Mentee onboarding + AI goal sharpener](https://havetml.com/f/3FJ8hp2sce) |
| Mentor setup | Topics, who you help, availability, calendar connect, "payouts not needed" | F5, F21 | [Onboarding by role · mobile](https://havetml.com/f/ekQgZHaZen) |
| Reverse mentor setup | Skills taught upward, who, what back (swap shown as later) | F2 | [Onboarding by role · mobile](https://havetml.com/f/ekQgZHaZen) |
| Home | Checklist with progress (dismissible), next session, requests, goal, latest notes, streak; empty state per widget; streak-at-risk banner; expired request with alternatives | F6, F20, F30, F31 | [Dashboard · web](https://havetml.com/f/9banG9CVAs), [Home · mobile](https://havetml.com/f/xmykZz5GQe) |
| OneLink editor | Profile, page mode, blocks with up, down, drag, hide, feature, add; field visibility; live preview | F7, F8, F9, F11 | [OneLink editor · web](https://havetml.com/f/mahACWyzMA) |
| Public OneLink | Cover by role, affiliation badge, goal and "Offer to mentor" (mentee mode), offers with Book or Request (mentor mode), "Paid offers coming soon" | F7, F8, F14 | [OneLink · public · web](https://havetml.com/f/GdsSSAHUbN) |
| Share | Copy link, share sheet, QR drawn on the page, share image | F10 | [Share your OneLink](https://havetml.com/f/aGm2V7H7xz) |
| Create offer | Session (30, 45, 60 min with a price each, buffer, notice, intake, recording default), cycle (1, 3, 6 months), resource (file or link, email capture, delivery email); paid prices locked by the flag | F12, F13, F16, F14 | [Create offer](https://havetml.com/f/ztcgnbPCEJ) |
| Discover | Search, filters (type, price, language, available this week), AI reasons, "Not relevant", empty state with the fix | F17, F18 | [Discover mentors · web](https://havetml.com/f/HsbkaCNXTB) |
| Request a cycle | Offer, goal attached, commitment, AI-drafted editable note, model-busy fallback | F19 | [Apply for a cycle · mobile](https://havetml.com/f/gGR3kfvs8a) |
| Requests inbox and accept | AI fit summary in the mentor's language (Arabic for Hamad), accept with terms, decline with reason, counter | F19, F20 | [Requests inbox](https://havetml.com/f/QJFMdUwwhf) |
| Booking and confirmation | Slots in the visitor's time zone with a time zone menu, mentor's local time, policy before booking, guest fields, Meet link, reschedule, cancel | F3, F22, F23 | [Book a session · mobile](https://havetml.com/f/6u3kgjzdtm) |
| Guest claim | Guest confirmation, claim email, claimed home | F3 | [Checkout (guest)](https://havetml.com/f/yffhyEzcGf) |
| Session page | Pre-session brief, consent table, typed notes, recording banner with stop, no-show, "still being written", AI notes (EN or AR), edit, confirm, auto-confirm, two-way feedback | F24, F25, F26, F27, F28, F34 | [Call room + consent](https://havetml.com/f/npBuaRGWyc), [Review AI notes + feedback](https://havetml.com/f/H7GCyc58En), [Pre-session brief](https://havetml.com/f/ZeVm5yjfGj) |
| Cycle space | Week tracker, plan with steps, notes, files, thread, "Plan next session" gate | F28, F29 | [Cycle space + AI call notes](https://havetml.com/f/NetwtU3g2Z) |
| Streak | Weeks in a row, this week, at risk with a suggested step, kept, not kept (mentor), rules by role | F30 | [Streaks · mobile](https://havetml.com/f/r9tqnNEhzC), [Streak at risk](https://havetml.com/f/UnXDPATCjM) |
| Settings: digest | Off, daily, weekly; email preview with steps due, next session, requests | F32 | [Notification settings](https://havetml.com/f/WWGhKaWZWX) |
| Checkout (mock, flagged) | "Preview only" banner, AED with VAT line, card, Apple Pay, Google Pay, refund terms, paid state | F14 | [Checkout (guest)](https://havetml.com/f/yffhyEzcGf) |
| Payout setup (mock, flagged) | Identity, IBAN, currency, schedule, "payouts ready" | F15 | [Earnings, payouts](https://havetml.com/f/CkJnjbDFAh) |
| Event log panel | Every event with role, source, platform | F33 | none |

## Flows

| Number | Name "Reader: goal" | Reader | Starts at | Ends when | Covers F-IDs |
|---|---|---|---|---|---|
| 1 | Mentee: sign up, sharpen your goal, publish your OneLink | Mentee (Omar) | Signed-out landing page, no account, no goal | Omar's public OneLink shows in mentee mode with his goal, no graduation year, and an "Offer to mentor" button; `onelink_published` logged | F1, F2, F4, F6, F7, F8, F11, F31, F33 |
| 2 | Mentor: set up, create a first free offer, share your OneLink | Mentor (Hamad, volunteer) | Role choice for a new Hamad with no offers | Share sheet shows link, QR and share image; "Copied"; `onelink_shared` logged | F2, F5, F7, F9, F10, F12, F16, F21, F33 |
| 3 | Mentee: find a match with reasons, send a request with a drafted note | Mentee (Omar) | Discover with "product management", mentors only | Home shows the request to Hamad as waiting with 7 days left; `request_sent` logged | F16, F17, F18, F19, F33 |
| 4 | Mentor: read the fit summary in Arabic, accept the request | Mentor (Hamad) | Requests inbox with Omar's pending request | Cycle space with Omar is open and active; `request_accepted` logged | F19, F20, F29, F33 |
| 5 | Mentee: book a session in your own time zone, then reschedule | Mentee (Omar) | Sara's public OneLink | Rescheduled confirmation shows the new time in GST and in Sara's GMT, with the Meet link; `session_booked` logged | F12, F22, F23, F33 |
| 6 | Mentee: consent to recording, get AI notes, confirm, see steps in your plan | Mentee (Omar) | Session page with Sara, 5 minutes before start, brief visible | The plan in the cycle space lists the three confirmed steps with owners and due dates | F24, F26, F27, F29, F34, F33 |
| 7 | Mentor: run a session with typed notes, get AI notes in Arabic | Mentor (Hamad) | Session lobby with Omar | Arabic notes confirmed by both, "Steps added to the plan" | F24, F26, F27, F33 |
| 8 | Mentee: give two-way feedback to unlock the next session | Mentee (Omar) | Cycle space with Hamad; last session confirmed; no feedback yet | The booking screen for the next session in the cycle opens; `feedback_submitted` logged | F28, F29, F33 |
| 9 | Mentee: keep a weekly streak that is at risk | Mentee (Omar) | Home on Friday with a 5-week streak and nothing logged this week | Streak shows 6 weeks and "This week is kept"; `step_completed` and `streak_week_kept` logged | F30, F31, F33 |
| 10 | Mentee: preview the digest email | Mentee (Omar) | Settings, digest set to weekly | Preview lists a step due, the next session with Sara and the unanswered request to Mariam | F32 |
| 11 | Reverse mentor: set up and appear in Discover | Reverse mentor (Dev) | Role choice for a new Dev | Discover filtered to reverse mentors shows Dev with an AI reason | F2, F8, F12, F17, F33 |
| 12 | Mentor: paid offers coming soon, mocked checkout and payouts | Mentor (Sara, paid) | Create offer, Resource tab, paid prices locked | Offers page says "Payouts ready. Paid offers go live when the flag is switched on."; `checkout_completed` and `payout_enabled` logged | F13, F14, F15, F16, F33 |
| 13 | Edge: request expires after 7 days | Mentee (Omar) | Home with a request to Mariam sent 49 hours ago and nudged | The request shows "Expired" with Hamad and Aisha as alternatives with reasons | F20 |
| 14 | Edge: mentor never confirms notes (auto-confirm after 72 hours) | Mentor (Sara) | Session notes ready; Omar confirmed; Sara not | Notes say "Confirmed automatically after 72 hours"; Sara's streak says the week is not kept | F27, F30, F33 |
| 15 | Edge: model down, notes still being written | Mentee (Omar) | Live recorded session with Sara; model down | After "Model is back", the notes are ready; before that the session counted as held with typed notes editable | F26, F33 |
| 16 | Edge: guest books, then claims an account | Mentee (Layla, guest visitor in London) | Sara's public OneLink, signed out | Layla's home shows the guest booking after claiming; `signup_completed` logged | F3, F22, F33 |
| 17 | Edge: the mentor does not show up | Mentee (Omar) | Session lobby 2 minutes after start, Aisha absent | No-show recorded, policy and streak effect stated, rebook offered | F25 |
| 18 | Edge: Discover finds nobody | Mentee (Omar) | Discover with filters that match no one | After pressing the suggested fix, Mariam appears | F17 |
| 19 | Edge: model down during goal sharpening and request drafting | Mentee (Omar) | Goal screen for a new Omar; model down | Home shows the hand-written goal and the request to Hamad as sent; `request_sent` logged | F4, F19, F33 |

Empty and edge states and where to reach them:

| State | Flow |
|---|---|
| Home with every widget empty plus the checklist | 1 (after saving the goal) |
| Handle taken with suggestions | 1 |
| Goal sharpener busy, goal written by hand, no milestones yet | 19 |
| Request note unavailable, simple fit points for the mentor | 19 |
| Cycle space with no steps | 4 |
| Plan next session blocked by missing feedback | 8 |
| Streak at risk | 9 |
| Mentor week not kept | 14 |
| Request expired with alternatives | 13 |
| Notes still being written | 15 |
| No-show | 17 |
| Discover with no results | 18 |
| "Paid offers coming soon" on a public page | 16 (Sara's page) |
| Requests inbox empty | Switch "Viewing as" to Sara and open Requests |

## Not drawn

| F-ID | Part not drawn | Reason |
|---|---|---|
| F13 | The buyer's library | The delivery email preview is drawn; the library is a separate surface (flow 48) not in the 46-flow slice. |
| F14 | VAT invoice document | Content depends on the payment provider, which is undecided. The prototype shows that it is emailed. |
| F20 | The 48-hour nudge email | The nudged state is drawn (flow 13); the email copy follows the digest template. |
| F21 | Date overrides, buffers and multi-calendar settings | Owned in detail by 03-connected-accounts. This slice draws the connect step and weekly hours. |
| F23 | Automatic refund on cancelling a paid session | Paid sessions are flagged off in Phase 0. The policy text is drawn. |
| F29 | File upload | Files are listed; upload is a standard control with no product decision. |
| F32 | Arabic digest | Arabic email layouts are owned by 05-arabic-rtl. |
| F33 | Events in a store | The prototype shows events in a panel; the store is an engineering choice. |

## Status

Checked on 2026-12-06: all 19 flows run start to end with the browser tool, clicking real buttons. Flows 1 to 18 ran at 1512 px (browser viewport), and again at 1280 px and 375 px inside same-origin iframes of those widths. Flow 19 ran at 1512 px and 375 px. Every flow's instruction bar reached its "Done:" state at each width checked. Zero JavaScript errors. No horizontal overflow at 375 px (fixed on the OneLink editor during the check). At 375 px the side navigation hides and the bottom navigation shows. Not checked on a physical phone.
