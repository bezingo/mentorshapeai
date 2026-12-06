# 05 · Prototype: mentorshape Reach (04)

Clickable HTML prototype: [index.html](index.html). One self-contained file, mock data only, no network loads. Open it in a browser and use the **Try these flows** box (bottom right; it folds away after a flow starts, click its title to reopen).

Readers: **Upskiller mentee (Priya Nair)**, **Mentor (Sara Khalil)**, plus an **under-18 mentee (Layla, 17)** for the safety edge, and the **recipient** (Rashid, Yousef) for the public pages. Mock context: UAE companies (fictional), Dunes University alumni, one campaign in Arabic. Requirement IDs are from [../03-prd.md](../03-prd.md). Existing static screens on HaveTML are linked in [../03-prd.md §7](../03-prd.md#7-ux).

## Screens

| Screen | Who sees it | What it shows | F-IDs |
|---|---|---|---|
| Reach home (empty state) | Priya | Gmail status, today's count against the cap of 40, guardrails, "No campaigns yet" | F6, F13 |
| Plan gate | Priya without the add-on | How Reach works, guardrails, both pricing options (model is an open decision) | F12 |
| Campaign setup | Priya | Goal, role, seniority, company type, industry, location, sessions, budget, ask in minutes, message language, tone | F1 |
| Candidate list | Priya, Sara | Ranked people with source, source date, 1–3 reasons; approve, skip, swap; "left out: on the do-not-contact list" note; after enrichment, verified work email with source and date or "No verified work email" | F2, F3, F4, F10 |
| No one matches (empty) | Priya | Empty state with "Widen location to UAE" | F2 |
| Draft review | Priya | Blush AI card per person: first message and two follow-ups as tabs, word count against limit, facts used with source, tone switch, edit, approve each, the fixed footer | F5 |
| Send queue | Priya | Approved messages with send times in the recipient's time zone; Preview; "Send approved now"; sent rows "in your Gmail Sent folder" with follow-up dates; cap banner; Gmail-paused banner | F6, F7, F13 |
| Send preview (modal) | Priya | The email as the recipient sees it, with footer, OneLink and opt-out link | F6, F10 |
| Reach inbox | Sara | Replies with class chip, evidence quote, confidence, summary; change class; approve the Arabic answer; add a referral for approval; out-of-office pause | F7, F8 |
| Guest booking (public) | Rashid (recipient) | Book 15 minutes without an account; then "Claim your own OneLink" | F9 |
| Recipient's email (simulated) | Yousef (recipient) | Sara's Arabic email from her Gmail, with the bilingual footer and opt-out link | F6, F10 |
| Opt-out page (public) | Yousef (recipient) | One-click confirm; done page with source and date, "Report as spam", "Delete my data" | F10, F13 |
| Reach dashboard | Sara | Contacted, reply rate (provisional), booked per 100; per campaign found, approved, contacted, replied, booked, cost per booked session; pause, stop, resume; auto-paused campaign with "Why?" | F11, F13 |
| Settings · connected accounts | Priya, Sara | Gmail send status and reconnect; LinkedIn shown disabled "after a legal and LinkedIn terms review" | F6, F14 (disabled only) |
| Not available (under-18) | Layla | "This page is not available for your account", no upsell; no Reach in the nav | N4.1 |

## Flows

| Number | Name | Reader | Starts at | Ends when | Covers |
|---|---|---|---|---|---|
| 1 | Upskiller mentee (Priya): set up a campaign | Upskiller mentee | Priya, Reach home, no campaigns, Gmail connected, 0 of 40 sent | The candidate list shows 12 ranked people with source, date and reasons, and the note "1 person was left out: on the do-not-contact list" | F1, F2, F10 |
| 2 | Priya: approve the list and get work emails | Upskiller mentee | Priya, candidate list with 12 found, none approved | Approved people show a verified work email with source and date; Tom shows "No verified work email"; Karim is skipped; Elena is swapped for Rami; "Draft messages" is enabled | F3, F4 |
| 3 | Priya: review and edit AI drafts | Upskiller mentee | Priya, draft review, 4 people with 3 unapproved drafts each | All 12 messages show "Approved" and "Go to send queue" appears. Editing an approved message shows "Edited after approval. Approve again" | F5 |
| 4 | Priya: approve and send within the daily cap | Upskiller mentee | Priya, send queue, 4 approved first messages, 12 of 40 sent today | 4 rows say "Sent · in your Gmail Sent folder" with follow-up dates (day 4, day 9); the counter reads 16 / 40 | F6, F7, F13 |
| 5 | Mentor (Sara): a reply arrives and is classified | Mentor | Sara, Reach inbox, 4 replies (yes in Arabic, referral, out-of-office, later) | Rashid has booked as a guest; Sara's dashboard shows the booking; the referral is added for approval; the out-of-office reply shows follow-ups paused until 14 Dec | F7, F8, F9, F11 |
| 6 | Mentor (Sara): an opt-out blocks a person everywhere | Mentor (starts as the recipient, Yousef) | Recipient's inbox with Sara's Arabic email | The opt-out page confirms the global block with source and date; Sara's people list shows Yousef "Opted out · hidden from all users"; Priya's search leaves him out ("2 people were left out") | F10, F13 |
| 7 | Mentor (Sara): check the dashboard and pause a campaign | Mentor | Sara, Reach dashboard, one campaign sending, one auto-paused | The sending campaign shows "Paused by you"; the banner explains the auto-pause at 2 spam reports and staff review | F11, F13 |
| 8 | Upskiller mentee (Priya, not paying): meet the plan gate | Upskiller mentee | Priya without the add-on opens Reach | After picking a pricing option and "Add Reach (mock)", Reach home shows the empty state | F12 |
| 9 | Edge: daily cap reached | Upskiller mentee | Priya, send queue, 4 approved, 38 of 40 sent today | 2 rows sent, 2 rows "Tomorrow · Tue 8 Dec"; the counter reads 40 / 40; the cap banner shows | F13, F6 |
| 10 | Edge: under-18 account sees no Reach | Mentee, under 18 (Layla) | Layla, home | No Reach in the nav or on home; the direct link shows "This page is not available for your account" with no upsell | N4.1 (no F-ID) |
| 11 | Edge: Gmail disconnected mid-campaign | Upskiller mentee | Priya, send queue, Gmail disconnected, 4 approved, 12 of 40 sent | "Send approved now" sends nothing (rows "Waiting for Gmail", counter stays 12 / 40); after "Reconnect Gmail" and send, 4 are sent once and the counter reads 16 / 40 | F6, F13 |
| 12 | Edge: no one matches | Upskiller mentee | Priya, campaign setup with narrow criteria (Al Ain, Chief AI officer) | The empty state shows; after "Widen location to UAE", 12 people are listed | F2 |

Empty and edge states: no campaigns (flow 1 start), plan gate (flow 8), no one matches (flow 12), no verified work email (flow 2), edited after approval (flow 3), daily cap (flow 9), Gmail paused (flow 11), out-of-office pause (flow 5), auto-pause on complaints (flow 7), opted out (flow 6), under 18 (flow 10).

## Not drawn

| F-ID | Reason |
|---|---|
| F14 | P2, only after the legal and LinkedIn terms review, and after the decision between assisted and manual sending. Settings shows a disabled LinkedIn row only. |
| F15 | P2, same reason as F14. |

Every other requirement (F1–F13) appears in at least one flow.

## Status

Checked on **2026-12-06**. Served with `python3 -m http.server 8704` and driven with the browser tools.
- All 12 flows were clicked start to end at **1512 px** wide (desktop) with `run_script`, and each reached its end state (checked by DOM assertions, for example counter text "16 / 40", "40 / 40", `#optout-done`, `#guest-done`, `#blocked`, row `#row-y1` absent).
- At **375 px** (the page loaded in a 375 px iframe), every screen was opened through its flow: no horizontal page overflow (`scrollWidth` 375) after one fix (grid children `min-width:0` on the draft review); the bottom nav replaces the side nav; the send preview modal fits. Draft tabs scroll sideways inside their own track by design.
- No JavaScript errors were reported on either width.
- Not checked: a real 1280 px window (the tool viewport was 1512 px; the layout uses a 1200 px max content width, so 1280 px renders the same), screen readers, and an Arabic UI locale (only Arabic message content is drawn; the RTL UI belongs to 05-arabic-rtl).
