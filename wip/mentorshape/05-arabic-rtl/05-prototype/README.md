# 05-arabic-rtl · Prototype

One self-contained file: [index.html](index.html). It needs no network: CSS and JavaScript are inline, the icons are inline SVG, and the fonts are system fallbacks for Instrument Sans, IBM Plex Sans Arabic and DM Mono. Serve it with `python3 -m http.server 8705 --directory .` and open `http://127.0.0.1:8705/index.html`.

The whole UI switches between **English, left to right** and **Arabic, right to left** from the globe switch in the top bar. Every switch is saved to the mock profile (`profiles.language`) and logged. Reviewer controls (dashed boxes) stay in English, left to right, on purpose: they sit outside the product.

## Screens

| # | Screen | What it shows | F-IDs |
|---|---|---|---|
| 1 | First-visit language picker | Arabic preselected from the browser; the choice is saved to the profile | F1, F12 |
| 2 | Home (mentee) | Greeting, next session with the time zone, goal with progress filling from the right, steps, a weekly streak filling from the right, latest AI notes. Empty state: "لا توجد جلسات بعد". Missing-string fallback on the streak hint. | F2, F3, F4, F6, F15 |
| 3 | Sara's OneLink | Page in the visitor's language; publish in English, Arabic or both; a block written in English only, tagged; an isolated `mentorshape.com/sara`; prices as "AED 350"; a page-language switch in the footer. One-language state: "هذه الصفحة متاحة بالإنجليزية فقط". | F4, F5, F8 |
| 4 | Booking | Arabic weekdays and dates, "6:00 م", the named time zone with a switch (Dubai, Riyadh, London), Sara's local time, a slot after midnight moving to Friday with a warning, the confirmation saying which language each invite went out in | F6, F7 |
| 5 | Session notes | Notes in the reader's language, the notes-language choice, quotes kept as spoken with a labelled translation, identical steps (S1–S3), owners and dates for both readers, the language-check chip, the failed-check notice, the "writing your version" loading state, an editable mixed transcript, confirm | F9, F10, F13, F14, F16 |
| 6 | Email previews | Daily digest and session reminder in the recipient's language and direction; a guardian note in Arabic and English in one email; a reviewer line per template saying what the code does today | F7 |
| 7 | Org dashboard | Stat tiles with left-to-right numbers, the privacy line, the invites table (first column on the right in Arabic), a language per invite, resend on a bounced invite | F2, F4, F7 |
| 8 | Settings | App language (saved to the profile), AI notes language, time zone, numbers (Western digits) | F1, F9 |
| 9 | Mixed text check | Arabic sentences holding handles, names, emails, URLs, codes and prices, and English sentences holding Arabic names, with isolation on (`<bdi>`) or off (today) | F5 |
| R | Reviewer: "Try these flows" and "Under the hood" | Flow buttons; what the server renders, the profile record, the `[A]` language context variables, missing strings, events | F12, F13, F15 |

States drawn: **empty** (Home with no sessions, flow 4; Session notes before the first session, through the nav after flow 2 or 3), **loading** ("Writing your English version…", flow 6), **error and edge** (failed language check, flow 5; bounced invite, flow 9; missing Arabic string, flow 7; slot after midnight, flow 3; one-language OneLink, flow 2; flash of the wrong direction in today's code, flow 1).

## Flows

| Number | Name | Reader | Starts at | Ends when | Covers F-IDs |
|---|---|---|---|---|---|
| 1 | Mentee: pick Arabic on the first visit and keep it | Mentee (مريم) | Language picker, no profile choice yet, browser set to Arabic | Home in Arabic; "Under the hood" shows `profiles.language = 'ar'`; "Open on a second device" opens straight in Arabic with no flash; "Compare: today's code" shows the English flash | F1, F2, F3, F12 |
| 2 | Mentee: open Sara's OneLink in Arabic | Mentee | Sara's OneLink, published in both languages | The page shows in Arabic, then English only with the note, then Arabic only with the English block tagged, then both; "تم نسخ الرابط" shows | F4, F5, F8 |
| 3 | Mentee: book a free intro in Arabic with the right time zone | Mentee | Booking, no slot picked, Dubai time zone | "تم الحجز" with الثلاثاء 8 ديسمبر · 6:00 م بتوقيت دبي, and "أرسلنا الدعوة بالعربية … وبالإنجليزية إلى Sara" | F6, F7 |
| 4 | Mentee: read the Arabic dashboard | Mentee | Home with an active collab | A step is ticked and the goal shows 3 of 5; the streak and progress fill from the right; the empty state "لا توجد جلسات بعد" shows | F2, F3, F4, F6 |
| 5 | Mentee: read Arabic AI notes and the digest email | Mentee | Session notes of 1 December, Arabic | The failed-check notice appears and clears; "تم تأكيد الملاحظات" shows; the Arabic digest opens right to left | F7, F9, F13, F16 |
| 6 | Edge: mixed-language session, each reader gets notes in their language | Mentee, then Mentor (Sara) | Session notes as Maryam (Arabic) | Sara sees English notes after the "Writing your English version…" state, with the same S1–S3, owners and dates, and the same quotes; an edited transcript line is saved | F9, F10, F14 |
| 7 | Edge: a string is missing in Arabic | Mentee | Home, with the Arabic streak hint removed | The hint shows in English with a dashed outline, left to right; no raw key; "Under the hood" lists `home.streakHint` | F15 |
| 8 | Edge: Latin handle and email inside Arabic sentences | Mentee | Mixed text check, isolation on | With isolation off, `@sara.pm - 3` and `Sara Khan، 2` scramble; with it on they read correctly; in English, Arabic names keep their place | F5 |
| 9 | Org admin: run the dashboard and invites in Arabic | Org admin (نورة) | Org dashboard, Arabic | Omar Haddad's invite language is العربية; the bounced invite shows "بانتظار التحقق" and the toast "أُعيد الإرسال بالعربية."; the dashboard switches to English | F2, F4, F7 |
| 10 | Mentor: change app and notes language in Settings | Mentor (Sara) | Settings, English | The app flips to Arabic ("الإعدادات", role tag "مرشدة") and back; with AI notes language set to Arabic, Session notes show Arabic inside an English app | F1, F9, F13 |

## Not drawn

| F-ID | Reason |
|---|---|
| F11 | Screen-reader behaviour cannot be shown in a static prototype. It needs a VoiceOver and TalkBack test on the built screens. The prototype does set `lang`, `dir` and localised `aria-label`s. |
| F7 (push and calendar invite text) | The product has no push notifications today, and calendar invites depend on 03 (Meet links). The booking confirmation states the language each invite goes out in. |
| F10 (transcription quality) | Transcription is a provider capability (03). Only the editable mixed transcript is drawn. |

## Status

Checked on **2026-12-06**. All 10 flows were run start to end in a browser through the "Try these flows" buttons, served on port 8705. Every flow reached its end state. Checks made in script: `html` `lang`/`dir` after each switch; `profiles.language` in the mock record; the slot after midnight moving to Friday in Dubai and back in London; 6:00 م Dubai = 2:00 م London; identical step owners and dates and byte-identical quotes across the two readers' notes; the fallback string isolated and logged with no raw key; the first table column on the right in Arabic; the progress fill anchored on the right. Widths: **1512 px** browser window (covers the 1280 px layout: side nav plus content) and **375 px** in a same-origin iframe, with no horizontal page overflow on any of the 10 flows or the email tabs (the invites table scrolls inside its own box). One defect was found and fixed: a screen-reader-only label in the invites table escaped its scroll box at 375 px. No console errors. No Eastern Arabic digits and no external requests in the file.
