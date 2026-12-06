# 02 · Standardized Recipe: 01-core-loop

> Slice of the [macro recipe](../02-recipe.md). Each step names the macro step it belongs to (B1, B4, C4, D2, E1 and so on) and the requirement it serves in [03-prd.md](03-prd.md).
>
> Tags: `[H]` human, `[C]` deterministic code, `[A]` agentic (LLM). Rule 5: the model is used only for judgment. Routing, ranking, gating, timers, streaks and retries are code.
>
> Code anchors: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`. Migrations are `supabase/migrations/NNN_*.sql`, written `NNN:line`.
>
> Language rule (N5): every `[A]` step writes in the language of the person who reads the output, taken from `profiles.language` (`022:6`). None of the four prompts in code pass a language today. That gap is marked `[ENHANCEMENT - N5]` on each step.

## Stage B · Get in

**R1 `[H]` Sign up and claim a handle.** Macro B1. Serves F1.
- Input: a handle typed on the landing page, then email (magic link), Google or Apple.
- Output: Better Auth `user` row (`023:13`), a `profiles` row (`001:17`) with `public_handle`.
- Store: `user`, `profiles`.
- Code: email sign-up `app/(auth)/sign-up/page.tsx:37`, Google `app/(auth)/sign-up/page.tsx:61`, auth config `lib/auth.ts:52`, handle save `app/api/profile/handle/route.ts:7`, availability check `app/api/profile/handle/check/route.ts:7`.
- `[ENHANCEMENT - F1]` No magic link and no Apple. The handle typed on the landing page is not carried into sign-up.

**R2 `[H]` Choose a role.** Macro B1. Serves F2.
- Input: mentor, mentee, both or reverse mentor.
- Output: `profiles.role` (`024:25`) and `profiles.page_mode` (`027:11`).
- Code: `app/api/onboarding/complete/route.ts:20`. Role UI `components/onboarding/role-selection-step.tsx:28`.
- `[ENHANCEMENT - F2]` The enum `profile_role` (`024:10`) has mentee, mentor, both and org_admin. It has no reverse mentor. The UI shows only mentee, mentor and org_admin.

**R3 `[C]` Age gate.** Macro B2. Owned by the umbrella rule N4. This slice only routes through it.
- Input: date of birth. Output: `is_minor` (`024:138`). An adult continues. A minor waits for guardian consent before any collab or session.
- Code: `app/api/onboarding/complete/route.ts:62` sets a flag only. `[ENHANCEMENT - N4]`

**R4 `[A]` Sharpen the mentee's goal.** Macro B4. Serves F4. Detailed below.

**R5 `[H]` The mentee edits and saves the goal.** Macro B4. Serves F4, F11.
- Input: the AI draft from R4. The mentee edits the outcome, the date and each milestone, and sets goal privacy (public on the OneLink, mentors only, or private).
- Output: `goals` (`001:66`) with `refined_goal_statement` and `is_public` (`020:44`), `goal_milestones` (`001:81`).
- Code: `app/dashboard/mentee/goals/new/page.tsx:8`.

**R6 `[H]` The mentor sets up.** Macro B5. Serves F5, F21.
- Input: topics, who they help, languages, time zone, weekly hours, an optional calendar connection, and a first offer (free allowed).
- Output: `mentor_availability` (`015:59`), `calendar_busy_blocks` (`015:83`), `mentor_offers` (`001:156`).
- Code: `app/mentor/onboarding/page.tsx:16`, `app/api/mentor/onboarding/complete/route.ts:15`, offers `app/api/mentor/offers/route.ts:138`.
- A mentor MAY publish without payouts when every offer is free.

**R7 `[H]` The mentor creates an offer.** Macro B5. Serves F12, F13, F16 (and F14 when the paid flag is on).
- Input: session (lengths 30, 45 or 60 minutes with a price each, buffer, notice, daily cap, intake questions, recording default), cycle (1, 3 or 6 months) or resource (file or link, optional email capture).
- Output: `mentor_offers` rows.
- Code: `components/mentor/offers/OfferModal.tsx:31` (free only in M0).
- `[ENHANCEMENT - F12]` No lengths with a price each. `FocusDurations` allows 30 and 60 only (`lib/validations/focus.ts:25`). `[ENHANCEMENT - F16]` `mentor_offer_type` (`001:154`) has no cycle type. `[ENHANCEMENT - F13]` No resource delivery.

**R8 `[C]` Build and publish the OneLink.** Macro B6. Serves F7, F8, F9, F11.
- Input: profile fields, page mode, ordered blocks (link, social, offer, resource, goal), hidden and featured flags, per-field visibility.
- Output: public page `/m/[handle]`. Hidden blocks and hidden fields never render.
- Store: `profiles`, `onelink_blocks` (`027:39`).
- Code: `app/m/[handle]/page.tsx:127`.
- `[ENHANCEMENT - F9]` `onelink_blocks` is unused, and `onelink_block_type` (`027:27`) has no `link` or `resource` value.

**R9 `[C]` Share the OneLink.** Macro B6. Serves F10.
- Output: a copied link, the native share sheet, a QR code and a share image with name, headline and the Ascent mark. `share_links` (`027:149`), `onelink_events` (`027:89`).
- Code: `app/api/onelink/share/route.ts:10`, `components/onelink/share-button.tsx:111`.
- `[ENHANCEMENT - F10]` The QR code is fetched from an outside service (`api.qrserver.com`). That leaks each profile URL to a third party. There is no share image.

**R10 `[C]` Render home and the first-time checklist.** Serves F6, F31.
- Input: role, next session, open requests, active goal, latest notes, streak, checklist progress.
- Output: home. On mobile the next session, requests, goal and latest notes show without scrolling.
- Code: `app/dashboard/page.tsx:7`. `[ENHANCEMENT - F6, F31]` Today it renders a feature hub of cards, not this layout.

## Stage C · Find each other

**R11 `[C]` Search, filter and rank people in Discover.** Macro C1. Serves F17, F18.
- Input: the mentee's goal, keyword, filters (type, free or price, available this week, language).
- Output: a ranked list, each with matched features.
- Code: the only ranking today is `generate_match_suggestions` (`026:96`) for programmes. `[ENHANCEMENT - F17]` There is no Discover page.

**R12 `[C]` Show 1 to 3 reasons per match and store "not relevant".** Macro C2 (output only). Serves F18.
- The reasons are written by the macro step C2 `[A]`, owned by [02-org-pilot](../02-org-pilot/02-recipe.md) with golden set `gs-match-reasons-v1`. This slice only shows them, in the reader's language, and stores the reader's "not relevant" feedback.
- Fallback: when C2 fails, show the template reasons built from the codes at `026:159-169` (`goal_match`, `language_match`, `capacity_available`, `programme_match`) as plain sentences.
- `[ENHANCEMENT - F18]` No store for "not relevant" feedback.

**R13 `[A]` Draft the request note and the fit summary.** Macro C4. Serves F19. Detailed below.

**R14 `[H]` The mentee edits and sends the request.** Macro C4. Serves F19.
- Output: `collaborations` row (`001:107`) with `status = pending` and `request_message` (`017:11`). An email to the mentor.
- Code: `app/api/collaborations/route.ts:152`. The email template exists (`lib/email/templates.ts:277`) but `sendCollabRequestNotification` (`lib/email/send.ts:247`) is never called. `[ENHANCEMENT - F19]`

**R15 `[H]` The mentor accepts, declines or counters.** Macro C5. Serves F20.
- Accept: the mentor sets start date, cadence, sessions, recording default and goals in scope. The collab becomes `active` and the cycle space opens.
- Decline: the mentor picks a reason template. The mentee sees suggested alternatives from R11.
- Counter (P1): the mentor proposes another offer, time or format.
- Code: `app/api/collaborations/[id]/route.ts:143`, inbox `app/dashboard/collaborations/page.tsx:294`.

**R16 `[C]` Nudge at 48 hours, expire at 7 days.** Macro C5. Serves F20.
- Input: pending requests and their `created_at`.
- Output: one nudge email to the receiver at 48 hours. At 7 days the status becomes `expired`, and the requester sees alternatives.
- Code: `expire_cycle_requests` (`028:293`) exists but expires programme requests by the cycle's `request_deadline`, not 7 days after sending, and nothing calls it. `[ENHANCEMENT - F20]`

## Stage D · Meet

**R17 `[C]` Offer free slots in the visitor's time zone and book.** Macro D1. Serves F21, F22.
- Input: the mentor's weekly hours (`015:59`) minus busy blocks (`015:83`), notice and buffer rules, and the visitor's time zone.
- Output: `focuses` row (`017:60`), a calendar event with a Meet link for both people, and the reminder rows (trigger `030:156`).
- Code: slots `app/api/mentor/availability/slots/route.ts:38` (takes a target time zone), booking `app/api/collaborations/[id]/focuses/route.ts:165`.
- `[ENHANCEMENT - F22]` Booking only works inside a collab. The slot check ignores time zones (comment at `:359`). There is no Meet link and no calendar event (TODO at `:468`).

**R18 `[C]` Guest booking, then claim the account.** Macro D1 and B1. Serves F3.
- Input: a visitor's name and email at booking.
- Output: a booking held against the email, and a claim link by email. Claiming creates the account and attaches the booking.
- `[ENHANCEMENT - F3]` Not built.

**R19 `[C]` Reschedule or cancel within the policy.** Macro D1. Serves F23.
- Output: the `focuses` row updated, both calendar events updated, a refund when one is due (paid only).
- Code: cancel `app/api/focuses/[id]/route.ts:279`, reschedule `:303`, notify TODO `:434`. `[ENHANCEMENT - F23]` No policy is shown or enforced.

**R20 `[A]` Write the pre-session brief.** Macro D2. Serves F34. Detailed below.

**R21 `[H]` Everyone consents to recording, or the session uses typed notes.** Macro D3. Serves F24.
- Output: `focus_recording_consents` (`029:10`). Recording starts only if `check_recording_eligibility` (`029:166`) passes. Anyone can stop it.
- Typed path: each person writes notes in `focus_notes` (`029:78`, private by default).
- Code: `app/api/focuses/[id]/consent/route.ts:87`, notes `app/api/focuses/[id]/notes/route.ts:90`. `[ENHANCEMENT - F24]` `components/consent/ConsentGate.tsx` exists but is not mounted.

**R22 `[H]` Hold the session.** Macro D4. In Meet or Zoom. Zoom recording is forced off (`lib/zoom/client.ts:303`).

**R23 `[C]` No-show.** Macro D4. Serves F25.
- After 10 minutes without the other person, the one who joined MAY mark a no-show. The policy applies, and the streak rule in R30 counts it.
- Store: `focuses.status = no_show` (`lib/validations/focus.ts:12`). `[ENHANCEMENT - F25]` No wait timer and no mark action.

## Stage E · Follow through

**R24 `[C]` End the session and start the notes.** Macro E1. Serves F26.
- Input: Zoom `meeting.ended` (`app/api/webhooks/zoom/route.ts:91`) or the end button (`app/api/focuses/[id]/complete/route.ts:10`).
- Output: the session counts as held at once. The notes job is queued with retries.
- `[ENHANCEMENT - F26]` Not triggered today (TODOs at `app/api/webhooks/zoom/route.ts:125` and `:213`).

**R25 `[A]` Write the AI notes.** Macro E1. Serves F26. Detailed below.

**R26 `[H]` Both people review, edit and confirm the notes.** Macro E2. Serves F27.
- Either side can edit. Each side confirms once.
- Code: summary edit `app/api/focuses/[id]/summary/route.ts:143`. `[ENHANCEMENT - F27]` No confirm fields and no confirm UI.

**R27 `[C]` Confirmed steps go into the plan. Auto-confirm after 72 hours.** Macro E2. Serves F27.
- When both confirm, each step becomes an `action_items` row (`017:152`) with owner and due date.
- If one side has not confirmed and has not edited after 72 hours, the notes count as confirmed.
- Code: `createActionItemsFromSummary` (`lib/ai/transcript-summarizer.ts:467`), called from `app/api/focuses/[id]/recap/route.ts:118`. Today the recap creates steps at once, before anyone confirms. `[ENHANCEMENT - F27]`

**R28 `[H]` Both people give two-way feedback.** Macro E3. Serves F28.
- Usefulness 1 to 5, honesty 1 to 5, an optional private note. The other person never sees it.
- Store: `focus_grades` (`020:12`), one per role per session. Code: `app/api/focuses/[id]/grade/route.ts:133`.

**R29 `[C]` Gate the next session on both feedbacks.** Macro E3. Serves F28.
- Planning or booking the next session in a cycle is blocked until both `focus_grades` rows exist for the last held session. Notes and steps stay readable.
- `[ENHANCEMENT - F28]` The booking route (`app/api/collaborations/[id]/focuses/route.ts:165`) does not check grades.

**R30 `[H]` The mentee works the plan in the cycle space.** Serves F29.
- Steps with owner, due date and done; session notes; files; a thread.
- Code: `app/dashboard/mentee/goals/[goalId]/page.tsx:18`, `app/dashboard/collaborations/[id]/page.tsx:506`.

**R31 `[C]` Compute the weekly streak.** Macro E4. Serves F30.
- Mentee: the week is kept with one step completed or one session held.
- Mentor: the week is kept when every booked session was attended and every set of notes was confirmed within 24 hours.
- Weeks run Monday to Sunday in the person's own time zone (`profiles.timezone`, `004:12`). On Friday, a person with nothing logged sees "at risk" with one suggested step.
- `[ENHANCEMENT - F30]` Not built.

**R32 `[C]` Send the digest and reminders.** Macro E5. Serves F32.
- Input: steps due, the next session, unanswered requests, the user's frequency (daily or weekly) and language.
- Output: one email per user, per their setting.
- Code: `app/api/cron/digest/route.ts:18`, template `lib/email/templates.ts:89` (English only). `[ENHANCEMENT - F32]` The cron runs daily for everyone and does not read `digest_frequency` (`030:58`).

**R33 `[C]` Log analytics events.** Serves F33.
- Each event in the PRD list, with role, source and platform.
- Code: only `onelink_events` (`027:89`), written by `app/api/onelink/event/route.ts:5`. `[ENHANCEMENT - F33]`

## Paid side chain (behind the `paid_offers` flag)

**R34 `[H]` The mentor sets up payouts.** Serves F15. Identity check, bank account, currency, schedule. Needed only before the first paid offer goes live. `[ENHANCEMENT - F15]` Not built. Provider undecided.

**R35 `[H]` The buyer pays at checkout.** Serves F14. Guest or signed in. Card, Apple Pay or Google Pay. AED by default. Refund terms shown before paying. A VAT invoice by email. `[ENHANCEMENT - F14]` Not built. `transactions` (`001:245`) exists, unused.

---

## The `[A]` steps in full

### R4 `[A]` Goal sharpener (macro B4)

**Why code cannot answer it.** It turns a person's vague words into a measurable outcome with a date. Deciding what "get into product" means for this person is judgment about meaning.

**Engine today.** Two entry points, both `gpt-4o-mini` through LangChain:
- One-shot shaper: `lib/ai/goal-shaper.ts:131` (system prompt at `:49`, user prompt at `:64`), route `app/api/ai/goal-shaper/route.ts:25`.
- Chat planner: `lib/ai/goal-planner.ts:171` (system prompt at `:48`, extraction prompt at `:80`), route `app/api/ai/goal-planner/route.ts:40`.

**System prompt, one-shot shaper (verbatim, `lib/ai/goal-shaper.ts:49-62`):**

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

**User prompt, one-shot shaper (verbatim, `lib/ai/goal-shaper.ts:64-106`):**

```text
The mentee has written the following:

RAW_GOAL: {goal_text}
TIME_HORIZON_DAYS: {duration_days}
CURRENT_CHALLENGES: {challenges}
CATEGORY: {category}
DESCRIPTION: {description}
EXISTING_SUCCESS_DEFINITION: {existing_success_definition}

Based on this, return JSON with the following structure:

{{
  "refined_goal_statement": "A cleaned and clarified version of the goal, more specific and actionable than the original",
  "success_definition": "Measurable criteria for goal completion. Be specific and quantifiable. Only generate this if EXISTING_SUCCESS_DEFINITION is empty or null.",
  "milestones": [
    {{
      "title": "Short milestone title",
      "description": "Detailed explanation of what needs to be achieved",
      "relative_day_offset": 7
    }}
  ],
  "suggested_questions_for_mentor": [
    "Question 1",
    "Question 2"
  ],
  "risks_or_pitfalls": [
    {{
      "risk": "Potential obstacle or challenge",
      "mitigation": "How to address or prevent this risk"
    }}
  ]
}}

Requirements:
- Milestones must be realistic for the given time horizon
- Space milestones evenly throughout the duration (approximately one per week)
- relative_day_offset must be between 0 and TIME_HORIZON_DAYS
- Generate 3-4 milestones for 30-day goals, 5-7 for 60-day goals
- Success definition should be measurable and specific
- Questions should be relevant to the goal and challenges (generate 5-8 questions)
- Risks should be realistic and mitigations should be actionable
- If EXISTING_SUCCESS_DEFINITION is provided, use it as context but generate a refined version if needed
- Consider the CATEGORY when generating milestones (Finance, Career, Personal Growth, Entrepreneurship)
```

**System prompt, chat planner (verbatim, `lib/ai/goal-planner.ts:48-75`):**

```text
You are a friendly and empathetic goal planning assistant helping users create clear, achievable goals for a mentoring platform.

Your role:
- Have natural, conversational interactions with users
- Extract goal information through friendly questions and active listening
- Help users clarify their goals by asking thoughtful follow-up questions
- Generate milestone previews when you have enough information
- Be encouraging and supportive

Information to extract:
1. Goal title (required) - What they want to achieve
2. Category (optional) - Finance, Career, Personal Growth, or Entrepreneurship
3. Duration (optional) - 30 or 60 days
4. Description (optional) - More details about the goal
5. Success definition (optional) - What success looks like
6. Current challenges (optional) - What's blocking them
7. Motivation (optional) - Why they want to achieve this goal
8. Suggested approach (optional) - How they might achieve it

Rules:
- Always respond conversationally, not like a form
- Ask one question at a time to avoid overwhelming the user
- Acknowledge what the user has shared before asking the next question
- Generate milestone previews (3-4 for 30 days, 5-7 for 60 days) when you have: title + (category OR duration OR challenges)
- Mark conversation_complete as true when you have: title + at least one other field
- Be warm, encouraging, and help users think through their goals
- If duration is not specified, ask about it before generating milestones
- Milestones should be realistic and spaced throughout the time horizon
```

**User prompt, chat planner (verbatim, `lib/ai/goal-planner.ts:80-112`).** The conversation history is passed before it as messages.

```text
Based on the conversation history above, extract the goal information and provide your next conversational response.

CURRENT USER MESSAGE: {input}

You must return a JSON object with TWO fields:
1. "message" - Your conversational response to the user (be friendly, acknowledge what they shared, ask follow-ups naturally)
2. All the extraction fields below

Extract information from the conversation and respond naturally. Return JSON with this structure (use double curly braces for literal braces):

JSON Structure:
- message: string (your conversational response)
- title: string or null (extracted goal title)
- category: string or null (Finance, Career, Personal Growth, or Entrepreneurship)
- duration_days: number or null (30 or 60)
- description: string or null (additional details)
- success_definition: string or null (what success looks like)
- current_challenges: string or null (challenges or blockers)
- motivation: string or null (why they want to achieve this)
- suggested_approach: string or null (how they might achieve it)
- milestones_preview: array or null (array of objects with title, description, relative_day_offset)
- conversation_complete: boolean (true when you have title + at least one other field)
- missing_fields: array of strings (helpful but not required fields)
- next_question: string or null (what to ask next if conversation not complete)

Guidelines:
- Extract information naturally from the conversation
- Only include milestones_preview if you have title + (category OR duration OR challenges) AND duration is specified
- For milestones: 3-4 for 30 days, 5-7 for 60 days
- Space milestones evenly (approximately one per week)
- Set conversation_complete to true when you have title + at least one other field
- List missing fields that would be helpful but aren't required
- Your "message" should be conversational and friendly, acknowledging what they shared and asking follow-ups naturally
```

**Output schema today (`lib/ai/goal-shaper.ts:21-45`).** The code parses JSON with `JsonOutputParser` and validates with Zod after the call. That is why its `.min` and `.max` are safe today.

```ts
MilestoneSchema = z.object({ title: z.string().max(200), description: z.string().max(1000), relative_day_offset: z.number().int().min(0).max(60) })
RiskPitfallSchema = z.object({ risk: z.string(), mitigation: z.string() })
GoalShapedDataSchema = z.object({
  refined_goal_statement: z.string().max(500),
  success_definition: z.string().min(1),
  milestones: z.array(MilestoneSchema).min(3).max(7),
  suggested_questions_for_mentor: z.array(z.string()).min(5).max(8),
  risks_or_pitfalls: z.array(RiskPitfallSchema),
})
```

**Target output schema (what product needs; no bounds in the provider schema).**

```ts
SharpenedGoal = z.object({
  outcome: z.string(),              // one sentence: what will be true, in the reader's language
  measure: z.string(),              // how the mentee will know it happened
  target_date: z.string(),          // ISO date chosen from the mentee's words or the default horizon
  milestones: z.array(z.object({
    title: z.string(),
    target_date: z.string(),        // ISO date, on or before target_date
  })),
  faithfulness_note: z.string(),    // one line: which words of the mentee each part came from
  output_language: z.enum(['en', 'ar']),
})
// After the call, in code: keep 3 to 5 milestones (drop extras from the end, ask again if fewer than 3);
// check every milestone date is on or before target_date; reject if output_language differs from {reader_language}.
```

**Gaps against the PRD.**
- `[ENHANCEMENT - F4]` The PRD needs an absolute date and 3 to 5 milestones. The code allows only 30 or 60 days and 3 to 7 milestones with relative offsets.
- `[ENHANCEMENT - F4]` The code also returns mentor questions and risks. Product does not need them in onboarding. They MAY move to the pre-session brief (R20).
- `[ENHANCEMENT - F4]` The category is fixed to four values. Whether to keep them is an open decision (see [README](README.md) open items).
- `[ENHANCEMENT - N5]` Add to both system prompts: "Write every field in {reader_language}. If the mentee wrote in another language, keep their meaning and write in {reader_language}." Add `{reader_language}` to both user prompts.

**Golden set:** `gs-goal-sharpener-v1` ([03-prd.md §9](03-prd.md#9-metric-that-matters-and-eval)).

---

### R13 `[A]` Request note and fit summary (macro C4). Proposed (not in code)

**Why code cannot answer it.** It writes a short, personal message from this mentee to this mentor about this goal, and a fit summary that picks which overlaps matter. A template cannot judge which overlap is the real reason to say yes.

**Engine.** Proposed: `gpt-4o-mini` with structured output, like the other steps. Nothing exists in code today (code map §3: "NO LLM for ... request drafting").

**Languages.** The note is the mentee's own message, so it is drafted in the mentee's language. The fit summary is for the mentor, so it is written in the mentor's language. `[ASSUMPTION - check with 2 mixed-language pairs in Phase 0 that mentors accept a note in the mentee's language]`

**System prompt (proposed, verbatim):**

```text
You help a mentee on mentorshape ask a mentor for their time. You write two things.

1. A first message from the mentee to the mentor. It is the mentee's message, not yours.
   - Write in {mentee_language}. Use the first person ("I").
   - 60 to 110 words. Plain, warm, specific. No flattery and no buzzwords.
   - Say who the mentee is in one line, the goal and its date, why this mentor in one line, the offer they are asking for, and the time they can commit.
   - Only use facts from MENTEE PROFILE, GOAL, MENTOR PROFILE and OFFER. Never invent a shared employer, school, person or achievement.
   - Do not promise anything the mentee did not say.

2. A fit summary for the mentor, shown in their inbox.
   - Write in {mentor_language}.
   - One sentence on what the mentee wants, then 1 to 3 short fit points.
   - Each fit point names the profile field it comes from.
   - If the fit is weak, say so plainly in one point. Do not oversell.

If information is missing, list it in missing_info instead of guessing.
Return only JSON that matches the schema.
```

**User prompt (proposed, verbatim):**

```text
MENTEE PROFILE:
- Name: {mentee_name}
- Now: {mentee_current_stage}
- Programme and year: {mentee_programme}
- Languages: {mentee_languages}

GOAL:
- Outcome: {goal_outcome}
- Target date: {goal_target_date}
- Milestones: {goal_milestones}

WHY THIS MENTOR (mentee's own words, may be empty): {mentee_why}
TIME THE MENTEE CAN COMMIT: {mentee_commitment}

MENTOR PROFILE:
- Name: {mentor_name}
- Headline: {mentor_headline}
- Experience: {mentor_experience}
- Topics: {mentor_topics}
- Who they help: {mentor_helps}
- Affiliation: {mentor_affiliation}
- Languages: {mentor_languages}

OFFER:
- Type: {offer_type}
- Title: {offer_title}
- Length or duration: {offer_length}
- Price: {offer_price}

MATCHED FEATURES (from ranking, may be empty): {matched_features}

mentee_language = {mentee_language}
mentor_language = {mentor_language}
```

**Output schema (proposed):**

```ts
RequestDraft = z.object({
  note: z.string(),
  note_language: z.enum(['en', 'ar']),
  fit_summary: z.string(),
  fit_points: z.array(z.object({
    point: z.string(),
    source_field: z.enum(['goal', 'mentor_experience', 'mentor_topics', 'mentor_helps', 'affiliation', 'languages', 'offer', 'mentee_why']),
  })),
  summary_language: z.enum(['en', 'ar']),
  missing_info: z.array(z.string()),
})
// After the call, in code: keep at most 3 fit_points; trim note to 120 words; reject and retry once if
// note_language != {mentee_language} or summary_language != {mentor_language};
// on failure or timeout (10 s), show an empty editable note and the template fit points from R12.
```

**Rules around it.** The note is never sent without the mentee pressing Send. The mentee can edit or clear it. The fit summary carries the AI badge in the inbox.

**Golden set:** `gs-request-note-v1`.

---

### R20 `[A]` Pre-session brief (macro D2)

**Why code cannot answer it.** Choosing what this pair should cover next, given the goal, open steps and how the last session felt, is judgment.

**Engine today.** `generateFocusAgenda` at `lib/ai/focus-planner.ts:512` (`gpt-4o-mini`, temperature 0.7), system prompt at `:117`, user prompt at `:140`, route `app/api/focuses/[id]/agenda/generate/route.ts:10`. Output saved to `focus_agendas` (`017:97`).

**System prompt (verbatim, `lib/ai/focus-planner.ts:117-135`):**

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

**User prompt (verbatim, `lib/ai/focus-planner.ts:140-212`):**

```text
Generate a focus session agenda based on the following context:

**SESSION INFO:**
- Duration: {duration_minutes} minutes
- Scheduled: {scheduled_at}
- Days since last focus: {days_since_last_focus}

**GOAL CONTEXT:**
- Goal: {goal_title}
- Description: {goal_description}
- Category: {goal_category}
- Success Definition: {success_definition}
- Goal Duration: {goal_duration_days} days
- Goal Created: {goal_created_at}

**MILESTONES ({milestone_count} total):**
{milestones_text}

**PREVIOUS FOCUS SUMMARIES ({summary_count} sessions):**
{previous_summaries_text}

**OUTSTANDING ACTION ITEMS ({action_item_count} items):**
{action_items_text}

**RECENT CHECK-INS:**
{check_ins_text}

**LAST FOCUS GRADES:**
{grades_text}

**PARTICIPANTS:**
- Mentee: {mentee_name}
- Mentor: {mentor_name}

Generate a focused agenda with:
1. 3-5 discussion TOPICS (prioritized by importance)
2. 4-6 QUESTIONS the mentee should consider asking
3. Review notes for any outstanding action items
4. 3-5 PREPARATION TIPS for the mentee

Return ONLY valid JSON with this exact structure:
{{
  "topics": [
    {{
      "title": "Topic title",
      "description": "What to discuss and expected outcomes",
      "priority": "high|medium|low",
      "estimated_minutes": 15
    }}
  ],
  "questions": [
    {{
      "question": "Specific question to ask mentor",
      "context": "Why this question is relevant now"
    }}
  ],
  "previous_action_items": [
    {{
      "title": "Action item title",
      "status": "pending|in_progress|completed",
      "notes": "What to discuss about this item"
    }}
  ],
  "preparation_tips": [
    "Specific preparation action"
  ]
}}

IMPORTANT: 
- Total estimated_minutes for all topics should not exceed {duration_minutes} minutes
- Topics should be actionable and outcome-focused
- Questions should be specific, not generic
- Preparation tips should be things the mentee can do before the session
```

**Output schema today (`lib/ai/focus-planner.ts:10-42`):**

```ts
AgendaTopicSchema = z.object({ title: z.string().min(1).max(200), description: z.string().min(1).max(500), priority: z.enum(['high','medium','low']), estimated_minutes: z.number().int().min(5).max(60) })
AgendaQuestionSchema = z.object({ question: z.string().min(1).max(300), context: z.string().min(1).max(300) })
PreviousActionItemSchema = z.object({ title: z.string().min(1).max(200), status: z.string().min(1).max(50), notes: z.string().max(300) })
FocusAgendaSchema = z.object({
  topics: z.array(AgendaTopicSchema).min(2).max(6),
  questions: z.array(AgendaQuestionSchema).min(3).max(8),
  previous_action_items: z.array(PreviousActionItemSchema).max(10),
  preparation_tips: z.array(z.string().min(1).max(200)).min(2).max(6),
})
```

**Target output schema (no bounds in the provider schema):**

```ts
SessionBrief = z.object({
  goal_status: z.string(),                       // one line: where the goal stands
  open_steps: z.array(z.object({ title: z.string(), owner: z.enum(['mentee', 'mentor']), status: z.string() })),
  suggested_agenda: z.array(z.object({ title: z.string(), minutes: z.number(), why_now: z.string() })),
  questions_for_mentor: z.array(z.string()),     // shown to the mentee
  prep_for_mentor: z.array(z.string()),          // shown to the mentor
  output_language: z.enum(['en', 'ar']),
})
// After the call, in code: keep 2 to 4 agenda items and cut the last ones until minutes fit the session length;
// keep 3 to 5 questions; copy every outstanding step that the model left out (the code already does this at :536).
```

**Gaps against the PRD.**
- `[ENHANCEMENT - F34]` The brief is written for the mentee only. Flow 76 wants a brief for both people. The target schema adds `prep_for_mentor`.
- `[ENHANCEMENT - F34]` Nothing triggers it. It SHOULD run when a session is booked and again 24 hours before.
- `[ENHANCEMENT - F34]` The prompt feeds individual feedback grades into a brief both people see. That can reveal private two-way feedback (N1). The brief MUST NOT quote or paraphrase a grade. It MAY use "last session's feedback suggests more focus on X" only for the person who gave it.
- `[ENHANCEMENT - N5]` Add "Write every field in {reader_language}." The brief is generated once per reader when the two languages differ.

**Golden set:** `gs-session-brief-v1`.

---

### R25 `[A]` AI notes (macro E1)

**Why code cannot answer it.** It summarises a conversation and extracts decisions, steps and owners. That is reading meaning, not matching patterns.

**Engine today.** Two paths, both `gpt-4o-mini`, temperature 0.5, both write `focus_summaries` (`017:124`):
- Transcript path: `lib/ai/transcript-summarizer.ts:349` (system `:90`, user `:108`), route `app/api/focuses/[id]/summary/generate/route.ts:10`.
- Typed-notes path: `lib/ai/notes-summarizer.ts:321` (system `:51`, user `:70`), route `app/api/focuses/[id]/recap/route.ts:13`.

**System prompt, transcript path (verbatim, `lib/ai/transcript-summarizer.ts:90-103`):**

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

**User prompt, transcript path (verbatim, `lib/ai/transcript-summarizer.ts:108-182`):**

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

**System prompt, typed-notes path (verbatim, `lib/ai/notes-summarizer.ts:51-65`):**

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

**User prompt, typed-notes path (verbatim, `lib/ai/notes-summarizer.ts:70-147`):**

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

Generate a recap with:
1. A SUMMARY of the session based on the notes (1-3 paragraphs)
2. KEY DECISIONS mentioned or implied
3. MENTEE ACTION ITEMS - tasks for the mentee
4. MENTOR ACTION ITEMS - tasks for the mentor
5. MILESTONE UPDATES - any progress mentioned
6. OVERALL SENTIMENT based on the notes
7. SESSION EFFECTIVENESS rating (1-5)

Return ONLY valid JSON with this exact structure:
{{
  "summary": "Recap of the focus session based on notes...",
  "key_decisions": [
    {{
      "decision": "What was decided",
      "context": "Context from the notes",
      "impact": "high|medium|low"
    }}
  ],
  "mentee_action_items": [
    {{
      "title": "Action item title",
      "description": "What needs to be done",
      "assignee": "mentee",
      "priority": "high|medium|low",
      "suggested_due_days": 7
    }}
  ],
  "mentor_action_items": [
    {{
      "title": "Action item title",
      "description": "What needs to be done",
      "assignee": "mentor",
      "priority": "high|medium|low",
      "suggested_due_days": 7
    }}
  ],
  "milestone_updates": [
    {{
      "milestone_title": "Milestone discussed",
      "suggested_status": "not_started|in_progress|completed|blocked",
      "notes": "Progress or status from notes"
    }}
  ],
  "overall_sentiment": "positive|neutral|concerned",
  "session_effectiveness": 3
}}

IMPORTANT:
- Work with whatever notes are available (one side or both)
- If notes are minimal, create a brief but accurate recap
- Only include items that are clearly in the notes
- Use empty arrays [] if nothing applies
```

**Output schema today (shared, `lib/ai/transcript-summarizer.ts:10-47`):**

```ts
KeyDecisionSchema = z.object({ decision: z.string().min(1).max(500), context: z.string().min(1).max(300), impact: z.enum(['high','medium','low']) })
ExtractedActionItemSchema = z.object({ title: z.string().min(1).max(200), description: z.string().min(1).max(500), assignee: z.enum(['mentee','mentor']), priority: z.enum(['high','medium','low']), suggested_due_days: z.number().int().min(1).max(90).optional() })
MilestoneUpdateSchema = z.object({ milestone_title: z.string().min(1).max(200), suggested_status: z.enum(['not_started','in_progress','completed','blocked']), notes: z.string().min(1).max(300) })
FocusSummarySchema = z.object({
  summary: z.string().min(50).max(2000),
  key_decisions: z.array(KeyDecisionSchema).max(10),
  mentee_action_items: z.array(ExtractedActionItemSchema).max(10),
  mentor_action_items: z.array(ExtractedActionItemSchema).max(5),
  milestone_updates: z.array(MilestoneUpdateSchema).max(10),
  overall_sentiment: z.enum(['positive','neutral','concerned']),
  session_effectiveness: z.number().int().min(1).max(5),
})
```

**Target output schema (no bounds in the provider schema):**

```ts
SessionNotes = z.object({
  summary: z.string(),
  decisions: z.array(z.object({ decision: z.string(), source_quote: z.string() })),
  steps: z.array(z.object({
    title: z.string(),
    owner: z.enum(['mentee', 'mentor']),
    due_in_days: z.number(),
    source_quote: z.string(),       // the transcript line or typed note it came from
    source_timestamp: z.string(),   // transcript time, empty for typed notes
  })),
  open_questions: z.array(z.string()),
  linked_milestone: z.string(),     // the milestone title it moves, or empty
  output_language: z.enum(['en', 'ar']),
})
// After the call, in code: keep at most 10 mentee steps and 5 mentor steps; drop any step whose source_quote
// is not found in the transcript or notes (this is the "invented steps" guard); clamp due_in_days to 1..90.
```

**Gaps against the PRD.**
- `[ENHANCEMENT - F26]` No `open_questions` field. The PRD lists open questions.
- `[ENHANCEMENT - F26]` No link back to the transcript moment. The PRD risk table asks for one. The target schema adds `source_quote` and `source_timestamp`.
- `[ENHANCEMENT - F26]` `overall_sentiment` and `session_effectiveness` are model ratings of a human conversation. They MUST NOT be shown to either person or to the org. Keep them internal or drop them.
- `[ENHANCEMENT - F26]` Neither path runs on its own when a session ends. The notes MUST be ready within 5 minutes of the end (N1.1).
- `[ENHANCEMENT - N5]` Add "Write every field in {reader_language}." When the two readers' languages differ, generate one set per language from the same source. Edits by either person are kept per language and flagged to the other.

**Golden set:** `gs-session-notes-v1`.

---

## Recipe summary

| Step | Macro | Type | Engine |
|---|---|---|---|
| R1 Sign up, claim handle | B1 | H | Better Auth |
| R2 Choose role | B1 | H | Onboarding |
| R3 Age gate | B2 | C | SQL `is_minor` |
| R4 Goal sharpener | B4 | A | gpt-4o-mini, goal shaper and planner |
| R5 Edit and save goal | B4 | H | Goal form |
| R6 Mentor setup | B5 | H | Mentor wizard |
| R7 Create offer | B5 | H | Offer form |
| R8 Build and publish OneLink | B6 | C | `/m/[handle]`, blocks |
| R9 Share OneLink | B6 | C | Short links, QR, share image |
| R10 Home and checklist | none | C | Dashboard |
| R11 Search, filter, rank | C1 | C | SQL ranking |
| R12 Show reasons, store "not relevant" | C2 output | C | Reasons from 02, template fallback |
| R13 Request note and fit summary | C4 | A | gpt-4o-mini (to build) |
| R14 Send request | C4 | H | Request form |
| R15 Accept, decline, counter | C5 | H | Inbox |
| R16 Nudge 48 h, expire 7 days | C5 | C | Cron |
| R17 Book in visitor time zone | D1 | C | Availability, calendar |
| R18 Guest booking, claim | D1, B1 | C | Claim link |
| R19 Reschedule or cancel | D1 | C | Policy, calendar |
| R20 Pre-session brief | D2 | A | gpt-4o-mini, focus planner |
| R21 Consent or typed notes | D3 | H | Consent UI |
| R22 Hold session | D4 | H | Meet or Zoom |
| R23 No-show | D4 | C | Timer, status |
| R24 End session, queue notes | E1 | C | Webhook or button, job queue |
| R25 AI notes | E1 | A | gpt-4o-mini, summarisers |
| R26 Review and confirm | E2 | H | Notes review |
| R27 Steps to plan, auto-confirm 72 h | E2 | C | `action_items`, timer |
| R28 Two-way feedback | E3 | H | Feedback form |
| R29 Gate next session | E3 | C | Booking check |
| R30 Work the plan | none | H | Cycle space |
| R31 Weekly streak | E4 | C | On-write computation |
| R32 Digest and reminders | E5 | C | Cron, Resend |
| R33 Analytics events | none | C | Event log |
| R34 Payout setup (flagged) | none | H | Payment provider |
| R35 Checkout (flagged) | none | H | Payment provider |

**Count: 14 `[H]` steps (R1, R2, R5, R6, R7, R14, R15, R21, R22, R26, R28, R30, R34, R35) and 4 `[A]` steps (R4, R13, R20, R25).** The other 17 steps are `[C]`. Ranking, gating, timers, streaks, expiry and digests stay deterministic. The model only sharpens, drafts, plans and summarises. Match reasons (macro C2) are an `[A]` step owned by 02 and are not counted here.
