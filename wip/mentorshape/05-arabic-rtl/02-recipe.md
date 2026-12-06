# 02 · Recipe: Arabic and right to left (sub-feature 05)

> Slice of the [macro recipe](../02-recipe.md). This slice cuts across every stage: it decides the language of each surface, email and `[A]` output. Steps are numbered `R1…R17` so they do not clash with the source PRD's `L1…L11` IDs.
> Tags: `[H]` human, `[C]` deterministic code, `[A]` agentic (LLM). Rule 5: the model is used only for judgment. Detecting a language, picking a template, formatting dates and checking output are code.
> Code anchors: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`, read on 6 Dec 2026.

## Chain

### Pick and keep the language (macro B1, B6)

**R1 `[C]` Suggest a language on the first visit.**
- Input: the browser language (`Accept-Language` on the server, `navigator.language` in the client).
- Output: a suggested locale, `ar` or `en`.
- Store: none for signed-in people (R3 saves the choice). For signed-out visitors, the choice is remembered for that browser.
- Code: `lib/i18n/context.tsx:21` starts every visit at `DEFAULT_LOCALE` (`en`, `lib/i18n/config.ts:4`). `[ENHANCEMENT - F1]` The browser language is never read.

**R2 `[H]` The person confirms or changes the language.**
- Input: the suggestion from R1.
- Output: the chosen locale.
- Where: the first-visit picker, onboarding, Settings, and the OneLink footer.
- Code: `components/ui/language-toggle.tsx:13`, mounted in `app/(auth)/layout.tsx:26`, `app/onboarding/layout.tsx:26` and `components/layout/dashboard-header.tsx:23`. `[ENHANCEMENT - F1]` There is no first-visit picker and no Settings section (`app/dashboard/settings/page.tsx:6`).

**R3 `[C]` Save the choice to the profile.**
- Input: the chosen locale.
- Output: `profiles.language` (`022:6`, `en` or `ar`).
- Code: today the choice goes only to localStorage (`lib/i18n/context.tsx:41`). `app/api/profile/me/route.ts` accepts no `language` field. `[ENHANCEMENT - F1]`

**R4 `[C]` Render `lang` and `dir` on the server.**
- Input: `profiles.language` when signed in; the visitor's remembered or browser language on public pages.
- Output: `<html lang="ar" dir="rtl">` or `<html lang="en" dir="ltr">` in the first HTML byte.
- Code: `app/layout.tsx:55` hard-codes `lang="en"`. The client fixes it after mount (`lib/i18n/context.tsx:34-35`), which causes a flash of the wrong direction. `[ENHANCEMENT - F12]`

### Render every surface (all stages)

**R5 `[C]` Render UI strings from the catalogue, with a fallback.**
- Input: the locale and a string key.
- Output: the Arabic or English string. If the Arabic key is missing at runtime, the English string, isolated left to right, and an `i18n_missing_string` event.
- Code: `useTranslation` at `lib/i18n/context.tsx:67`; catalogues `lib/i18n/locales/en.ts`, `lib/i18n/locales/ar.ts` (376 lines each). 30 of 48 pages bypass the catalogue. `[ENHANCEMENT - F4, F15]`

**R6 `[C]` Format dates, times, numbers, prices and time zones.**
- Input: a timestamp, the reader's locale and time zone (`profiles.timezone`, `004:12`, or the device time zone).
- Output: "الثلاثاء 8 ديسمبر · 6:00 م" or "Tuesday 8 December · 6:00 pm", Western digits, prices as "AED 350", and a named time zone on booking.
- Code: the slots API converts to a target time zone (`app/api/mentor/availability/slots/route.ts:63`). 11 formatters hard-code `'en-US'` (for example `lib/email/templates.ts:45`, `:58`). `[ENHANCEMENT - F6]`

**R7 `[C]` Isolate mixed-direction text.**
- Input: any name, handle, URL, email, code or user-written text placed inside a sentence of the other direction.
- Output: the span wrapped in `<bdi>` (or `dir="ltr"` for inputs).
- Code: `dir="ltr"` on email inputs only (`app/(auth)/sign-in/page.tsx:109`). `[ENHANCEMENT - F5]`

**R8 `[C]` Pick each email's language by recipient.**
- Input: the recipient's `profiles.language`; for people without a profile, the language the sender chose (`org_invites.language`, `025:43`); for guardians, both languages.
- Output: one email per recipient in their language, with `dir` and `lang` set on the email's `<html>`.
- Code: invites pick the staff-chosen language (`app/api/org/invites/route.ts:188-194`). Match intro and guardian consent read a `locale` field that `profiles` does not have (`app/api/counselor/matches/intro/route.ts:114-115`, `app/api/guardian-consent/route.ts:122`). Digest, session reminder and collab request templates are English only (`lib/email/templates.ts:89`, `:192`, `:277`). `[ENHANCEMENT - F7]`
- Macro: A2 (invites), B2 (guardian consent), C3 (match intro), E5 (digest, reminders).

### OneLink in two languages (macro B6)

**R9 `[H]` The OneLink owner publishes in English, Arabic or both, and writes each block's versions.**
- Output: a publish-languages setting and per-block text in each language.
- Code: `onelink_blocks` (`027:39`) is unused. `[ENHANCEMENT - F8]`

**R10 `[C]` Show the visitor their language first.**
- Input: the visitor's language (R1) and the page's publish languages (R9).
- Output: the page in the visitor's language if published; otherwise the page's own language, whole, with a one-line note.
- Code: `app/m/[handle]/page.tsx:127` has no locale logic. `[ENHANCEMENT - F8]`

### AI output in the reader's language (macro B4, C2, C4, D2, E1)

**R11 `[C]` Build the language context for an `[A]` call.**
- Input: the reader's profile (`language` `022:6`, `gender` `004:8`, `timezone` `004:12`), their notes-language choice (F9), and the input text.
- Output: the variables `{reader_language_name}`, `{reader_gender_rule}`, `{mixed_language_policy}`, `{numerals_policy}`, `{date_format_example}`, `{time_format_example}`, `{reader_timezone}`, and dates already formatted for the reader (R6).
- Code: none. `[ENHANCEMENT - F13]`

**R12 `[A]` Every `[A]` step writes in the reader's language.**

Why code cannot answer it: writing natural Arabic (or English) from mixed input, choosing which terms stay in Latin script, and keeping gender agreement are judgments about language. Code can only check the result (R13).

How it works: every `[A]` step appends one shared fragment to its system prompt and adds one field to its output schema. The step's own task does not change.

*Shared language fragment. Proposed (not in code).* Appended to the end of the system prompt of B4, C2, C4, D2, E1 and R14:

```text
LANGUAGE RULES (always apply; they override any example text above)
- Write every human-readable value in {reader_language_name}. The input may be in Arabic, English or both. The reader reads {reader_language_name}.
- When you write Arabic, write clear Modern Standard Arabic that sounds spoken. Use short sentences. Address the reader directly. {reader_gender_rule}
- Keep these exactly as they appear in the input, in their original script: people's names, @handles, URLs, email addresses, company names, product names, course codes and file names.
- When you quote a person, copy their words in the language they used. Never translate inside quote marks.
- Mixed input: {mixed_language_policy}
- Numbers: {numerals_policy}
- Write dates like "{date_format_example}" and times like "{time_format_example}", in the reader's time zone ({reader_timezone}).
- JSON keys and enum values (for example "high", "mentee", "in_progress") stay exactly as the schema says, in English. Only human-readable text follows these rules.
- Set "output_language" to the language you actually wrote in.
```

| Variable | Filled by R11 with | Default |
|---|---|---|
| `{reader_language_name}` | `Arabic` or `English`, from the reader's notes-language choice, else `profiles.language` | `profiles.language` |
| `{reader_gender_rule}` | Female: "Use feminine forms when you address the reader." Male: "Use masculine forms when you address the reader." Not set: "Avoid gendered forms of address; rephrase with a noun or an infinitive instead." (N5.1) | From `profiles.gender` |
| `{mixed_language_policy}` | "Write the whole answer in {reader_language_name}. A technical term with no common equivalent MAY stay in English once, in Latin script. Do not switch language mid-sentence otherwise." `[ASSUMPTION - the exact list of terms that stay in English is set by the native reviewer (N5.3) after the first 30 golden cases]` | As written |
| `{numerals_policy}` | "Use Western digits 0-9 only (for example 20 ديسمبر, 3 خطوات)." Decided by the source PRD (L6, non-goals). | As written |
| `{date_format_example}` | `الثلاثاء 27 أكتوبر` or `Tuesday 27 October` | By locale |
| `{time_format_example}` | `6:00 م` or `6:00 pm` | By locale |
| `{reader_timezone}` | IANA name and label, for example `Asia/Dubai (GST, UTC+4)` | `profiles.timezone`, else the device time zone |

*Schema addition (every `[A]` step):*

```ts
// added to each step's existing output object
output_language: z.enum(['en', 'ar']),
```

*Existing prompts the fragment attaches to.* None of them carries any language instruction today (grep of `lib/ai/` for "arab", "language", "locale" and "english" finds only date formatting, 6 Dec 2026). The full user templates and schemas are owned by [01-core-loop](../01-core-loop/02-recipe.md). Quoted here verbatim: each system prompt, and the variable block of each user template.

1. **B4 Goal sharpener.** `lib/ai/goal-shaper.ts:49` (system), `:64` (user), schema `:39-45`.

```text
You are a coaching assistant that helps people clarify goals into concrete milestones and success criteria.
You always think in terms of 30–60 day outcomes, not vague aspirations.
Your output is used to power a mentoring platform.

Guidelines:
- Transform vague goals into specific, actionable milestones
- Generate realistic milestones spaced throughout the time horizon (approximately one per week)
- For 30-day goals: generate 3-4 milestones
- For 60-day goals: generate 5-7 milestones
- Make success criteria measurable and specific
- Generate relevant questions that mentees should ask their mentors
- Identify realistic risks and provide actionable mitigation strategies
- Consider the goal category when generating milestones and questions
- If the user already provided a success definition, use it as context but don't repeat it verbatim
```

User template, variable block (`lib/ai/goal-shaper.ts:64-71`):

```text
The mentee has written the following:

RAW_GOAL: {goal_text}
TIME_HORIZON_DAYS: {duration_days}
CURRENT_CHALLENGES: {challenges}
CATEGORY: {category}
DESCRIPTION: {description}
EXISTING_SUCCESS_DEFINITION: {existing_success_definition}
```

Gaps: `[ENHANCEMENT - F13]` no language rule; an Arabic goal may come back in English. The schema uses `.min`/`.max` on arrays (`milestones ... .min(3).max(7)`, `:42`), which the provider gotcha forbids; owned by 01.

2. **D2 Pre-session brief.** `lib/ai/focus-planner.ts:117` (system), `:140` (user).

```text
You are an expert mentoring session planner specializing in creating focused, actionable meeting agendas.
Your role is to help mentors and mentees have productive focus sessions by generating well-structured agendas.

Guidelines for creating effective agendas:
1. TOPICS should be prioritized based on urgency and impact on goal progress
2. HIGH priority topics should address blockers, overdue milestones, or critical decisions
3. MEDIUM priority topics cover regular progress discussions and skill development
4. LOW priority topics are nice-to-have discussions if time permits
5. Estimate time realistically - leave buffer for discussion
6. QUESTIONS should help mentees get specific, actionable guidance
7. PREPARATION TIPS should be concrete actions the mentee can take before the session
8. If there are outstanding action items, they should be reviewed early in the session
9. Consider the mentee's recent mood and blockers when planning the session tone
10. Aim for 3-4 main topics that fit within the session duration
11. GRADES from the previous session provide important context:
    - Low usefulness (1-2) suggests the previous session didn't meet needs - address this
    - Low honesty (1-2) suggests communication barriers - plan for a more open discussion
    - If one party's grade is missing, note this as a pending action
    - High grades mean the format is working well - continue the approach
```

User template, first block (`lib/ai/focus-planner.ts:140-145`):

```text
Generate a focus session agenda based on the following context:

**SESSION INFO:**
- Duration: {duration_minutes} minutes
- Scheduled: {scheduled_at}
- Days since last focus: {days_since_last_focus}
```

Gaps: `[ENHANCEMENT - F13]` no language rule. `[ENHANCEMENT - F6]` `{scheduled_at}` is formatted `'en-US'` (`lib/ai/focus-planner.ts:460`). The brief is read by both people; R11 runs once per reader if their languages differ.

3. **E1 AI notes from typed notes.** `lib/ai/notes-summarizer.ts:51` (system), `:70` (user), schema `FocusSummarySchema` (`lib/ai/transcript-summarizer.ts:39-47`).

```text
You are an expert at creating focus session recaps from meeting notes.
You are given the notes that the mentee and/or mentor took during or after a focus session.
Your role is to synthesize these notes into a comprehensive session recap.

Guidelines:
1. SUMMARY should capture the key points from the notes in 1-3 paragraphs
2. Extract any KEY DECISIONS that were mentioned or implied in the notes
3. Extract ACTION ITEMS - look for tasks, to-dos, follow-ups mentioned in notes
4. Assign items to MENTEE or MENTOR based on context
5. Look for MILESTONE UPDATES - any progress mentioned on existing milestones
6. Infer SENTIMENT from the tone and content of notes
7. Rate SESSION EFFECTIVENESS based on how substantive the notes are
8. Be accurate - only extract what is in the notes, don't invent
9. If only one party's notes are available, work with what you have
10. If notes are sparse, still create a useful recap from the available information
```

User template, variable block (`lib/ai/notes-summarizer.ts:70-93`):

```text
Create a focus session recap from the following notes.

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

**SESSION AGENDA (if prepared):**
{agenda_text}

**MENTEE'S NOTES:**
{mentee_notes}

**MENTOR'S NOTES:**
{mentor_notes}
```

4. **E1 AI notes from a transcript.** `lib/ai/transcript-summarizer.ts:90` (system), `:108` (user).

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

User template, first line (`lib/ai/transcript-summarizer.ts:108`) and transcript block (`:127-128`). Lines 110-125 between them carry the same SESSION INFO, GOAL CONTEXT, MILESTONES and AGENDA variables as the typed-notes template above.

```text
Analyze the following focus session transcript and generate a comprehensive summary.
```

```text
**TRANSCRIPT:**
{transcript}
```

Gaps for both E1 prompts: `[ENHANCEMENT - F13]` no language rule. `[ENHANCEMENT - F6]` `{session_date}` is formatted `'en-US'` (`lib/ai/notes-summarizer.ts:267`, `lib/ai/transcript-summarizer.ts:300`). `[ENHANCEMENT - F14]` The schema has no item ids and no quotes, so a second-language version cannot be matched item by item. Product needs: a stable `id` on every decision and step, and a `quotes` list with `speaker`, `quote` and `quote_language`. `FocusSummarySchema` also uses `.min`/`.max` on arrays and numbers; owned by 01.

5. **C2 Match reasons** and **C4 Request note.** Not built (02·F, 01·F19). Their proposed prompts in 02 and 01 MUST end with the fragment above.

Store written: whatever the host step writes (`goals`, `focus_agendas`, `focus_summaries`), plus `output_language` (R13 reads it).

**R13 `[C]` Check the output language.**
- Input: the `[A]` output, `output_language`, the reader's language and the allowed Latin spans (names, handles, URLs, emails, product names, quotes) from the input.
- Output: pass, or one retry with the line "Your last answer was not in {reader_language_name}. Rewrite every human-readable value in {reader_language_name}." added to the user prompt. If the retry fails, the output is shown with a notice and an `ai_language_guard_failed` event.
- Check: script share of human-readable values (Arabic letters versus Latin letters outside allowed spans), the digit set (no Eastern Arabic digits), and `output_language`.
- Code: none. `[ENHANCEMENT - F16]`

### Mixed-language session notes (macro E1, E2)

**R14 `[A]` Write the notes for a second reader in their language. Proposed (not in code).**

Runs only when the two people's notes languages differ. E1 writes the canonical notes in the mentee's notes language `[ASSUMPTION - the goal owner's language keeps the plan in one language; the user must confirm (open item)]`. R14 renders the same notes for the other reader. It never re-reads the transcript, so both versions hold the same items.

Why code cannot answer it: rewriting summaries, decisions and steps into another language so they read naturally, while keeping meaning, is language judgment. Code checks that nothing was added or dropped.

System prompt:

```text
You rewrite mentorshape AI session notes for a second reader who reads another language.
You get notes that mentorshape AI already wrote, as JSON, in {source_language_name}.
Write the same notes in {reader_language_name}. Do not add, remove, merge or reorder anything.

Rules:
1. Keep every item. The output has the same decisions, steps, quotes and open questions, in the same order, with the same ids.
2. Keep owners, due dates, priorities and statuses exactly as given. Never change who owns a step.
3. Copy every "quote" value character for character, in the language it was spoken. Put your translation of a quote only in "quote_gloss".
4. Write each step as a short action. When the reader owns the step, address the reader directly.
5. Do not add advice, praise or opinions that are not in the source notes.
{language_rules}
```

`{language_rules}` is the shared fragment from R12, filled for this reader.

User prompt:

```text
READER: {reader_display_name} ({reader_role})
READER LANGUAGE: {reader_language_name}
OTHER PERSON: {other_display_name} ({other_role})
SESSION DATE: {session_date_reader_format}

SOURCE NOTES ({source_language_name}):
{source_notes_json}

Return JSON only, in the schema you were given.
```

Output schema:

```ts
const ReaderNotes = z.object({
  output_language: z.enum(['en', 'ar']),
  summary: z.string(),
  key_decisions: z.array(z.object({
    id: z.string(),
    decision: z.string(),
    context: z.string(),
  })),
  steps: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    owner: z.enum(['mentee', 'mentor']),
    due_date: z.string(), // ISO date, copied from the source
  })),
  quotes: z.array(z.object({
    id: z.string(),
    speaker: z.enum(['mentee', 'mentor']),
    quote: z.string(),
    quote_language: z.enum(['en', 'ar']),
    quote_gloss: z.string(),
  })),
  open_questions: z.array(z.object({
    id: z.string(),
    question: z.string(),
  })),
})
// After the call, code checks: same ids and counts as the source, owners and due dates unchanged,
// every quote byte-identical. On failure: retry once, then show the source notes with a notice.
```

Store written: a per-language notes version (see [04-4f.md](04-4f.md#file-where-data-is-saved)). `[ENHANCEMENT - F14]`

**R15 `[C]` Transcribe Arabic and mixed calls.** An external speech-to-text service returns a speaker-labelled transcript; the person can edit it. Owned by [03-connected-accounts](../03-connected-accounts/). `[ENHANCEMENT - F10]`

**R16 `[H]` Each reader reviews and confirms the notes in their own language.** Part of macro E2. Confirming either version confirms the shared steps (same ids). Code: no confirm UI today (`app/api/focuses/[id]/recap/route.ts:118` creates action items unless the caller opts out). `[ENHANCEMENT - 01·F27]`

### Release

**R17 `[H]` A native Arabic writer reviews new and changed strings before release.** Output: a review record per launch-slice screen (N5.3). Who reviews is an open item.

## Recipe summary

| Step | Type | Engine |
|---|---|---|
| R1 Suggest language on first visit | C | Browser language |
| R2 Confirm or change language | H | Picker, Settings, OneLink footer |
| R3 Save to profile | C | `profiles.language` |
| R4 Server renders `lang` and `dir` | C | Root layout |
| R5 Strings from catalogue, with fallback | C | `lib/i18n` |
| R6 Dates, times, numbers, time zones | C | Locale formatter |
| R7 Isolate mixed-direction text | C | `<bdi>` |
| R8 Email language per recipient | C | Resend templates |
| R9 Publish OneLink in EN, AR or both | H | OneLink editor |
| R10 Visitor sees their language first | C | OneLink page |
| R11 Build language context | C | Profile fields |
| R12 Every `[A]` step in the reader's language | A | gpt-4o-mini, shared fragment |
| R13 Check output language | C | Script and digit check, one retry |
| R14 Notes for a second reader | A | gpt-4o-mini (proposed) |
| R15 Transcribe Arabic and mixed calls | C | Speech-to-text provider (03) |
| R16 Each reader confirms notes | H | Session page |
| R17 Native review of strings | H | Arabic copy reviewer |

**Count: 4 `[H]` steps (R2, R9, R16, R17), 2 `[A]` steps (R12, R14).** R12 is not a new model call: it is one fragment added to the 5 macro `[A]` steps. R14 is the only new call, and it runs only when two readers differ. Everything else, including the language check, is code.
