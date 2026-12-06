# 03 · PRD: Arabic and right to left (sub-feature 05)

> Part of the [mentorshape umbrella](../03-prd.md). Inherits the problem from [../00-problem-statement.md](../00-problem-statement.md) and the ICP from [../01-icp.md](../01-icp.md).
> Source: [PRD-05 · Arabic and right to left](https://havetml.com/f/DSyUp6U6Jn) (19 Oct 2026, draft). Source IDs `L1…L11` are renumbered `F1…F11` in source order. `F12…F16` are new and say where they come from in "Was".
> Code anchors: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`, read on 6 Dec 2026.

## 1. Summary

Every launch-slice screen, OneLink page, email and AI output works in Arabic, right to left, as well as in English. Language follows the person: it is picked on the first visit, saved to the profile, and rendered by the server so the page never flashes in the wrong direction. Every `[A]` step answers in the reader's language through one shared language rule, so a mixed Arabic and English session gives each person notes in their own language.

## 2. Goals

- An Arabic-first student can use every screen of the closed beta in Arabic, mirrored, with no English left except names, handles, URLs and prices.
- The language choice is made once and follows the person to every device, email and AI output.
- Mixed text (Latin names, handles, emails and URLs inside Arabic) never scrambles.
- AI output (goal sharpener, request note, pre-session brief, AI notes) comes back in the reader's language, with quotes kept in the language spoken.
- A careers office can run its dashboard and invites in Arabic or English.

| Goal (from source) | Metric | Target |
|---|---|---|
| Arabic users get a complete product | Launch-slice screens fully translated and mirrored | 100% (gate, §9) |
| People choose Arabic | Share of active users with Arabic UI in the university pilot | Tracked, no target |
| Arabic calls produce good notes | Arabic or mixed sessions with notes confirmed without heavy edits | 70% `[ASSUMPTION - hypothesis from the source PRD; reset after 4 weeks of beta data]` |

## 3. Scope note

This slice is cross-cutting (system requirement N5). It owns the language rules. The screens themselves belong to the sub-features that own them (01 to 04). The "launch slice" is the 46 closed-beta flows listed in Flows & Features §17.

## 4. Users

See [../01-icp.md](../01-icp.md). Prototype readers:

| Reader | Who | Language in the prototype |
|---|---|---|
| Mentee | مريم الهاشمي (Maryam Al Hashimi), BBA 2027, Arabic-first | Arabic |
| Mentor | Sara Khan, alumna, product manager in London | English |
| Org admin | نورة الفلاسي (Nora Al Falasi), careers office | Switches between both |

## 5. Requirements

### 5.1 Functional

Coverage measured on 6 Dec 2026: **18 of 48 `page.tsx` files under `app/` call `useTranslation` or `useI18n`; 30 do not.** The 18 are the marketing pages, sign-in, sign-up, onboarding, `/join`, org workspace, invites, affiliations, programmes, programme matches and match respond. The 30 include home (`app/dashboard/page.tsx`), the session page (`app/focuses/[id]/page.tsx`), all goal pages, all collaboration pages, the counsellor home and term report, mentor setup, settings, and the public OneLink (`app/m/[handle]/page.tsx`).

| ID | Was | Requirement | Flows (product · prototype) | P | Acceptance | Code today |
|---|---|---|---|---|---|---|
| F1 | L1 | Language setting in onboarding and Settings. On the first visit the language MUST default to the browser language. The choice MUST be saved to the profile and follow the person to every device. | 121, 196 · proto 1, 10 | P0 | Switching is instant, with no reload. After sign-in on a second device, the app opens in the saved language. | **Partial.** A toggle exists (`components/ui/language-toggle.tsx:13`) in auth, onboarding and the dashboard header (`components/layout/dashboard-header.tsx:23`). It writes only to localStorage (`lib/i18n/context.tsx:41`, read at `:26`). The default is always `en` (`lib/i18n/context.tsx:21`), never the browser language. Settings has no language section (`app/dashboard/settings/page.tsx:6`). `profiles.language` (`022:6`) is never written from the UI; `app/api/profile/me/route.ts` accepts no `language` field. |
| F2 | L2 | Right-to-left layout on every launch-slice screen. | 196 · proto 1, 4, 9 | P0 | `dir="rtl"` on Arabic pages. No physical left or right CSS. The RTL QA checklist (N5.2) passes on every launch-slice screen. | **Partial.** 18 of 48 pages use the catalogue (see above). Direction is set only after the page mounts (`lib/i18n/context.tsx:34-35`). A grep of `app/` and `components/` finds 392 physical direction classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`) against 101 logical ones. |
| F3 | L3 | Arabic type: IBM Plex Sans Arabic, tracking 0, no upper-casing, display line-height about 1.3. | 196 · proto 1, 4 | P0 | Matches the design-system rules. | **Built**, once `lang="ar"` is on `<html>`: `styles/mentorshape-theme.css:311-327`. Font loaded at `app/layout.tsx:26`. It only applies after mount until F12 lands. |
| F4 | L4 | Component labels localised: role tags, statuses, buttons, weekday letters. | 196 · proto 2, 4, 9 | P0 | No English strings in Arabic screens, except names, handles, URLs and prices. | **Partial.** Catalogue `lib/i18n/locales/en.ts` and `ar.ts`, 376 lines each, with 18 sections (`en.ts:2-354`). 30 of 48 pages are hard-coded English, for example "Speaks:" at `app/m/[handle]/public-profile-content.tsx:692` and the screen-reader label "Toggle language" at `components/ui/language-toggle.tsx:21`. |
| F5 | L5 | Mixed text: names, handles, URLs, emails and code isolated so they do not scramble. | 196 · proto 2, 8 | P0 | `mentorshape.com/sara` renders correctly inside an Arabic sentence. Emails and URLs are typed left to right. | **Partial.** `dir="ltr"` on email inputs (`app/(auth)/sign-in/page.tsx:109`, `app/(auth)/sign-up/page.tsx:129`, `app/join/page.tsx:162`). No `<bdi>` anywhere in `app/` or `components/`. |
| F6 | L6 | Dates and times use Western digits, "الثلاثاء 27 أكتوبر" and "6:00 م". The time zone is shown on booking. | 196 · proto 3, 4, 5 | P0 | The booking screen names the time zone. Every date and time on an Arabic screen, email or AI output follows the format. | **Partial.** The slots API converts to a target time zone (`app/api/mentor/availability/slots/route.ts:18`, `:63`). 11 formatters hard-code `'en-US'`, for example `lib/email/templates.ts:45`, `:58`, `lib/ai/notes-summarizer.ts:267`, `lib/ai/focus-planner.ts:460`. |
| F7 | L7 | Emails, push notifications and calendar invites go out in the recipient's language. | 196 · proto 3, 5, 9 | P0 | A guardian (parent) note goes out in Arabic and English. Each email's language matches the recipient's `profiles.language`, or the language the sender chose for people without a profile. | **Partial.** Arabic versions exist for `orgInviteTemplate` (`lib/email/templates.ts:350`), `guardianConsentTemplate` (`:430`) and `matchIntroTemplate` (`app/api/counselor/matches/intro/route.ts:17`). English only: `digestEmailTemplate` (`:89`), `sessionReminderTemplate` (`:192`), `collabRequestTemplate` (`:277`). Two defects: the match intro selects `profiles.locale` (`app/api/counselor/matches/intro/route.ts:114-115`) and the guardian route reads `profile.locale` (`app/api/guardian-consent/route.ts:122`). `profiles` has no `locale` column (it is `language`, `022:6`), so the guardian email always falls back to English, and the intro select likely fails `[ASSUMPTION - confirm with one call against staging]`. No push. No calendar invite (Meet TODO at `app/api/collaborations/[id]/focuses/route.ts:468`). |
| F8 | L8 | Bilingual OneLink: publish in English, Arabic or both. Visitors see their language first. | 197 · proto 2 | P1 | A language switch is on the OneLink. Each block can have both versions. | **Missing.** `app/m/[handle]/page.tsx` does not use the catalogue. `onelink_blocks` (`027:39`), which has a `payload` field that could hold both versions, is unused. |
| F9 | L9 | Arabic AI: goal sharpener, request drafter and notes in Arabic. The user picks the notes' language. Quotes stay in the language spoken. | 97, 99, 198 · proto 5, 6, 10 | P1 | The notes-language choice exists per person. Golden-set gates in §9 pass. | **Missing.** No prompt in `lib/ai/` mentions language (grep, 6 Dec 2026). Dates passed into prompts are formatted `'en-US'` (`lib/ai/notes-summarizer.ts:267`, `lib/ai/transcript-summarizer.ts:300`). The request drafter is not built (01·F19). |
| F10 | L10 | Arabic and mixed-language transcription. | 198 · proto 6 | P1 | Tested on 20 real mixed calls before launch. The transcript is editable. | **Missing.** No transcription provider in code; `focuses.transcript_url` (`017:60`) is only stored. Owned with [03-connected-accounts](../03-connected-accounts/). |
| F11 | L11 | Accessibility in Arabic: screen readers read the correct direction and labels. | 126 · not drawn | P1 | VoiceOver and TalkBack pass on the key flows. | **Missing.** Not tested. Screen-reader labels are English (`components/ui/language-toggle.tsx:21`). |
| F12 | New, from N5 ("the server renders `lang` and `dir` from `profiles.language`") | The server MUST render `lang` and `dir` before first paint: from `profiles.language` when signed in, and from the visitor's language on public pages. | 196 · proto 1 | P0 | Reloading an Arabic account shows Arabic, right to left, from the first frame. No flash of English or left-to-right layout. | **Missing.** `app/layout.tsx:55` hard-codes `lang="en"`. `dir` is set client-side after mount (`lib/i18n/context.tsx:32-37`), so Arabic users see a flash of the wrong direction. |
| F13 | New, from N5 and the source build note "the prompt carries the user's language" | Every `[A]` step MUST append the shared language rule (see [02-recipe.md R12](02-recipe.md#r12-a-every-a-step-writes-in-the-readers-language)) with the reader's language, gender rule, mixed-language policy, numerals policy, date format and time zone. | 97, 99, 198 · proto 5, 6 | P0 | All 5 macro `[A]` steps (B4, C2, C4, D2, E1) carry the fragment. `gs-arabic-output-v1` gates pass. | **Missing.** No `[A]` prompt has any language instruction (see 02-recipe R12). |
| F14 | New, from umbrella §8 ("a mixed session produces notes in each reader's language") and L9 | When the two people in a session read different notes languages, each MUST get the notes in their own language. Both versions MUST hold the same steps, owners and dates. Quotes MUST stay in the language spoken. A quote in the other language MAY show a labelled mentorshape AI translation underneath `[ASSUMPTION - helps a reader who does not read the other language; check with 3 mixed pairs in phase 0]`. | 198 · proto 6 | P1 | Mentee and mentor versions have the same number of decisions and steps, the same owners and the same due dates. Every quote is byte-identical to the transcript or typed notes. | **Missing.** `focus_summaries` allows one row per session (`focus_id ... UNIQUE`, `017:126`). |
| F15 | New, from the source build note "one message catalogue … no strings in components except through the catalogue" | If an Arabic string is missing at runtime, the screen MUST show the English string for that label only, isolated left to right, and log the key. It MUST NOT show a raw key or an empty label. The beta MUST NOT open with any missing string in the launch slice. | 196 · proto 7 | P0 | The prototype's missing-string flow shows the English fallback and a logged key. The release check counts zero missing keys. | **Partial.** `ar` is typed against `en` (`lib/i18n/locales/ar.ts:3`, type at `en.ts:376`), so a missing catalogue key fails the build. There is no runtime fallback or logging. Hard-coded strings bypass the catalogue entirely. |
| F16 | New, from N5 and §9 gates | After every `[A]` call, code MUST check the output language. If it is wrong, retry once. If it is still wrong, show the output with a notice ("Written in English. Ask for Arabic") and log it. | 198 · proto 5 | P0 | Every guard result is logged as an event (N6). The notice appears in the prototype's notes screen when the check fails. | **Missing.** |

### 5.2 Non-functional

System requirements N1 to N10 apply (see [../03-prd.md §5.2](../03-prd.md#52-non-functional-system-apply-to-every-sub-feature)). This slice is the owner of **N5 (Language)**. Slice-specific additions:

| ID | Requirement | Acceptance |
|---|---|---|
| N5.1 | **Copy rules.** Arabic screens MUST be written Arabic first, not translated line by line. Address people directly (أنت) in short sentences. Use neutral phrasing where possible. Where Arabic needs gender, use `profiles.gender` (`004:8`). Use the glossary: "دورة إرشاد" (mentorship cycle), "جلسة" (session), "مرشد" (mentor), "متعلّم" (mentee), "مرشد عكسي" (reverse mentor), "ملاحظات الذكاء الاصطناعي" (AI notes). Prices keep the code in UI ("AED 350") and read "350 درهم" in running text. | A native reviewer signs off each launch-slice screen (N5.3). |
| N5.2 | **RTL QA checklist** (from the source). Navigation, side menu and back arrows on the correct side; chevrons mirrored. Progress bars and streak weeks fill right to left. Toggles slide the right way. Clocks, play icons, checkmarks, the logo and the Ascent arches are not mirrored. Arabic text fields align right; emails and URLs are typed left to right. Tables put the first column on the right; numbers stay left to right. Mixed paragraphs have no stray punctuation at the wrong end. Charts follow one rule for the time axis (open item). | The checklist passes on every launch-slice screen at 375 px and 1280 px. |
| N5.3 | **Native review.** Every Arabic string in the launch slice MUST be reviewed by a native Arabic writer before the beta opens. | A review record per screen. Who reviews is an open item. |
| N5.4 | **People's own words are never changed by a language switch.** Switching the UI language changes the interface only. Goals, bios, messages and typed notes show in the language they were written in, isolated with `<bdi>`. | In the prototype, Maryam's Arabic goal stays Arabic when the UI is English. |
| N5.5 | **Cost and latency.** The language rule adds no extra model call on the normal path. The guard (F16) retries at most once. A second-language notes version (F14) is one extra call per session, only when the two readers differ. | Measured per session in the event log. |
| N5.6 | **Privacy holds across languages.** A second-language notes version MUST be built only from the notes both people can already see. It MUST NOT expose a person's private typed notes (`focus_notes.is_private` defaults to true, `029:78`) to the other person. N1 and N3 apply. | An RLS test on the per-language notes store mirrors the N1 test. |
| N5.7 | **Western digits.** All numbers use 0–9 on Arabic screens, emails and AI output. | Golden-set numerals gate (§9) and the QA checklist. |

### 5.3 Dependencies and config

| Item | Use | Status |
|---|---|---|
| `next/font` IBM Plex Sans Arabic (`app/layout.tsx:2`, `:26`) | Arabic type | In use |
| OpenAI `gpt-4o-mini` | All `[A]` steps in Arabic | In use. Arabic quality for this product is unproven `[ASSUMPTION - validate with gs-arabic-output-v1 before the beta]`. |
| Transcription provider (Recall.ai per Flows & Features §16) | F10 | Not chosen in code. Owned by 03. Confirm Arabic and mixed-language quality before promising F10. |
| Resend | Right-to-left email templates | In use |
| A native Arabic copy reviewer | N5.3 | Not named (open item) |

## 6. Data

See [04-4f.md §File](04-4f.md#file-where-data-is-saved).

### 6.1 Connector checks

Not a data source.

## 7. UX

Clickable prototype: [05-prototype/index.html](05-prototype/index.html), with its flows in [05-prototype/README.md](05-prototype/README.md). The key surface is the **whole app with the language switch**: every screen in the prototype flips between English left to right and Arabic right to left. The existing static Arabic screens on HaveTML are the visual reference: [Landing AR](https://havetml.com/f/QDswb6eESb), [Dashboard AR](https://havetml.com/f/FJ3qhUFagr), [OneLink AR mobile](https://havetml.com/f/qtM6YK3Jzq), [Booking AR mobile](https://havetml.com/f/rGxkBd4Waj).

## 8. Edge cases

| Case | Expected behaviour |
|---|---|
| The browser is Arabic but the person picks English | English is saved to the profile. The browser language is not used again for that person. |
| A signed-out visitor opens a OneLink | The page shows in the visitor's browser language if the owner published it. A switch on the OneLink changes it, and the choice is remembered for that browser. |
| The OneLink is published in one language only, and the visitor's language is the other | The whole page shows in the page's language, buttons included, with a one-line note "This page is in English only" in the visitor's language. `[ASSUMPTION - the persona analysis found Arabic chrome on English content worse than English only; check with 3 Arabic-first students in the beta]` |
| A "both" OneLink has a block written in one language only | That block shows its one version, isolated, with a small language tag. The rest of the page stays in the visitor's language. |
| A mixed Arabic and English session | Each person gets notes in their own notes language (F14). Steps, owners and dates are identical in both versions. Quotes keep the words as spoken. |
| The model answers in English to an Arabic reader | The guard retries once (F16). If still wrong, the output shows with "Written in English. Ask for Arabic" and the event is logged. |
| Arabic input full of English terms ("product manager", "Figma", "case study") | Names, product and company names stay in Latin script. Other terms follow `{mixed_language_policy}` (02-recipe R12). |
| A speaker uses Gulf dialect | Quotes keep the words as spoken. The register of the rest of the notes (dialect or Modern Standard Arabic) is an open item. |
| An Arabic string is missing at runtime | That label shows in English, isolated, and the key is logged (F15). Never a raw key. |
| A Latin name, @handle, email or URL sits inside an Arabic sentence | It is wrapped in `<bdi>`, so punctuation and the `@` stay in place (F5). |
| An email goes to someone without a profile (guardian, invitee) | Invites use the language staff chose per invite (`org_invites.language`, `025:43`). A guardian note goes out in Arabic and English in one email. |
| The device time zone differs from the profile time zone | Booking shows the device time zone, names it, and lets the person change it. Weekdays are computed in the viewer's time zone, so a slot near midnight shows the right day. |
| A person asks for Eastern Arabic digits | Not offered (non-goal). The request is logged as an open item. |
| A person asks for Hijri dates | Not offered. Open item. |
| The person's gender is not set and Arabic needs a gendered form | The copy and the AI rephrase to avoid the gendered form (N5.1). |
| A screen reader in Arabic | Reads right to left with Arabic labels (F11). |

## 9. Metric That Matters and eval

### 9.1 Metric That Matters

**Arabic launch-slice completeness:** the share of launch-slice screens (the 46 closed-beta flows) that pass the RTL QA checklist (N5.2) in Arabic with zero untranslated strings and native review done (N5.3).

| Gate | Threshold | When measured |
|---|---|---|
| Beta opens for an Arabic-first cohort | **100%** of launch-slice screens | Before the beta invite goes out |
| Missing strings at runtime | **0** `i18n_missing_string` events on launch-slice screens in the first 2 weeks | Daily, weeks 1–2 of the beta |
| Arabic notes quality (after F9 ships) | **≥ 70%** of Arabic or mixed sessions have notes confirmed without heavy edits `[ASSUMPTION - "heavy" means more than 30% of characters changed; validate in phase 0]` | Weekly from the first update after launch |
| Arabic use | Share of active users with Arabic UI | Tracked, no target |

### 9.2 Events (adds to the umbrella §9.3)

`language_selected` (with `source`: browser default, picker, settings, OneLink switch), `language_changed`, `notes_language_changed`, `ai_language_guard_passed`, `ai_language_guard_retry`, `ai_language_guard_failed`, `i18n_missing_string` (with `key` and `screen`).

### 9.3 Golden sets per `[A]` step

The language rule (R12) rides on every macro `[A]` step. Content quality stays with each owner's golden set; this slice adds the language gates.

| Step | Golden set | Gate |
|---|---|---|
| R12 language rule on B4, D2, E1 | **`gs-arabic-output-v1`** (new, owned by 05): **30 Arabic inputs**. 10 goal-sharpener inputs (B4): vague goals written in Arabic, 4 of them with English terms mixed in. 12 AI-notes inputs (E1): 6 sets of Arabic typed notes and 6 mixed Arabic and English transcripts. 8 pre-session brief inputs (D2): collaborations whose goal, steps and last feedback are in Arabic. Each case lists the allowed Latin spans (names, handles, URLs, emails, product and company names, quotes). | **Correct language:** 30 of 30 outputs have `output_language = ar` and pass the guard (after at most one retry). **No English leakage:** ≥ 95% of outputs have zero Latin-script words outside the allowed spans; no output has more than 2. **Numerals:** 100% use Western digits 0–9; 0 Eastern Arabic digits. **Dates:** 100% of dates follow "الثلاثاء 27 أكتوبر" and "6:00 م". **Quotes:** ≥ 95% of quotes are byte-identical to the source. **Gender:** ≥ 90% correct agreement where the reader's gender is set. **Schema:** 100% valid JSON with English enum values. |
| R12 on C2 and C4 | Arabic cases in `gs-match-reasons-v1` (02) and `gs-request-note-v1` (01) | The same language gates as `gs-arabic-output-v1` apply to their Arabic half. |
| R14 per-reader notes | The 6 mixed transcripts from `gs-arabic-output-v1`, each rendered for an English-reading mentor and an Arabic-reading mentee (12 outputs) | 100% same item count, ids, owners and due dates as the source. 100% quotes byte-identical. ≥ 85% rated "says the same thing" by a bilingual reviewer. Language gates as above. |
| Content quality | `gs-goal-sharpener-v1` (20 AR of 40), `gs-session-notes-v1`, `gs-session-brief-v1` | The owner gates in [../03-prd.md §9.4](../03-prd.md#94-eval-per-a-step) MUST hold for the Arabic half as well as the English half. |

The digest (E5) and reminders are code templates, not `[A]` steps (no LLM writes them, per the code map §3). Their Arabic versions are checked by the RTL QA checklist and the F7 acceptance, not by a golden set.

## 10. Objectives and anti-objectives

**This milestone IS**

- Arabic as a full, mirrored product for the launch slice, in one codebase and one catalogue.
- Language that follows the person: picked once, saved to the profile, rendered by the server.
- Every AI output in the reader's language, through one shared rule and a code guard.
- Emails in the recipient's language, with a bilingual guardian note.

**This milestone is deliberately NOT**

| Not building | Why |
|---|---|
| Separate Arabic and English products or codebases | Source non-goal. One catalogue and logical CSS keep both languages in step. Two products drift. |
| Eastern Arabic digits by default | Source non-goal. UAE apps use Western digits. An opt-in setting stays an open question. |
| Dialect-specific UI copy | Source non-goal. Clear Modern Standard Arabic that sounds spoken works across the Gulf and the region. |
| Machine-translated UI strings shipped without native review | The source copy rules say write Arabic first, not line by line. The persona analysis found translated Arabic chrome worse than English only. |
| Automatic translation of people's own words (bios, goals, messages, typed notes) | The source asks OneLink owners to write each version (L8). Translating a person's words puts words in their mouth. Only AI-written notes (blush, "mentorshape AI") are rendered per reader. |
| Languages other than English and Arabic | The config supports `en` and `ar` only (`lib/i18n/config.ts:1`). The ICP is UAE universities that teach in English with Arabic-first students. Each new language multiplies QA. |
| Hijri calendar dates | Not in the source. The UAE app norm is Gregorian dates with Arabic month names. Kept as an open item. |
| An Arabic voice agent | The school pilot plan mentions voice, but PRD-05 does not. The voice route is a placeholder (`app/api/voice/route.ts:86`, canned replies from `:134`). |
| Per-screen RTL redesigns | Logical CSS mirrors the layout by itself. Only icons with direction (arrows, chevrons) get mirrored variants. |
