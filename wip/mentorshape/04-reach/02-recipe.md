# 02 · Standardized Recipe: mentorshape Reach (04)

> Sub-feature 04 of the [mentorshape umbrella](../README.md). It expands the **Reach side chain** of the [macro recipe](../02-recipe.md#side-chains): `[C]` find candidates → `[A]` draft a personal first message → `[H]` approve each send → `[C]` send from the user's own account, within daily caps → `[C]` track replies.
>
> Tags: `[H]` human, `[C]` deterministic code, `[A]` agentic (LLM). Rule 5: the model is used only for judgment. Search, ranking, enrichment, caps, scheduling, suppression and footers are code.
>
> Code anchors: branch `cursor/m0-school-pilot-mvp-7931` @ `16508a7`. **No Reach code exists today.** A search of `app/`, `lib/`, `components/` and `supabase/migrations/` for campaign, outreach, unsubscribe, opt-out, suppression, Gmail and Unipile found nothing Reach-related. Every step below is `[ENHANCEMENT]` unless it names an existing anchor it reuses.
>
> Release phase 2 (after launch), paid, invited users only. Build MUST NOT start before the legal review is signed off (see [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives) and README Open items).

## Macro link

| Macro side-chain step | Steps here |
|---|---|
| (gate, implied by system N4) | S0 |
| `[C]` find candidates | S1, S2, S3, S4, S5 |
| `[A]` draft a personal first message | S6 |
| `[H]` approve each send | S7 |
| `[C]` send from the user's own account, within daily caps | S8, S9 |
| `[C]` track replies | S10, S11, S12, S13 |
| (not in macro) opt-out, abuse, dashboard, billing | S14, S15, S16, S17, S18 |

> The macro chain lists reply tracking as `[C]` only. PRD R8 also needs an `[A]` reply classification and an `[H]` answer approval (S11, S12). The umbrella macro recipe should add them.

## The chain

**S0 `[C]` Eligibility gate.**
- Input: the signed-in profile (`profiles` `001:17`: `date_of_birth` `004_profile_extended_fields.sql:7`), its org memberships (`org_members` `001:195`, `organizations.is_school` `021:13`, `organizations.org_type` `024_b1_onboarding.sql:54`, default `school`), the Reach entitlement, and the Reach release flag.
- Output: Reach is shown, or hidden with no upsell (minor), or shown as a plan gate (adult without the add-on).
- Rule: Reach is available only when `is_minor` is false (not null), the person is not a member of a school org, the add-on is active, and the release flag is on. The flag stays off in production until legal sign-off.
- Store: none (read only).
- Code today: `is_minor(dob)` at `024_b1_onboarding.sql:138` and `is_minor(profile_id)` at `029_b6_sessions_recording_notes.sql:143`. Onboarding computes age in route code at `app/api/onboarding/complete/route.ts:37-42`. Nothing checks entitlement. `[ENHANCEMENT - N4.1]` `[ENHANCEMENT - F12]`
- Note: `is_minor(dob)` returns NULL when the date of birth is missing. S0 MUST treat NULL as not eligible.

**S1 `[H]` Connect the sending account.**
- Input: the user's Google account, with the Gmail send permission switched on in the 03 connect screen (flow 181, 185).
- Output: a connected sending account with status `healthy`.
- Store: the 03 connected-account store (owned by [03-connected-accounts](../03-connected-accounts/)).
- Code today: Google scopes are Calendar read-only (`lib/google/calendar-client.ts:19-22`). Better Auth Google sign-in requests no extra scopes (`lib/auth.ts:38-47`). There is no Gmail send. `[ENHANCEMENT - F6]`
- LinkedIn (flow 186) is P2 and comes only after the legal and LinkedIn terms review. The existing LinkedIn OAuth (`app/api/auth/linkedin/callback/route.ts:21`, `lib/linkedin.ts:76`) is a one-time import of the user's own profile. It is not a sending connection. `[ENHANCEMENT - F14]`

**S2 `[H]` Start a campaign.**
- Input: one of the user's goals (`goals` `001:66`), who to reach (role, seniority, company type, industry, location), how many sessions, budget, the ask in minutes, the message language (default `profiles.language`, `022_m3_i18n_language_pwa.sql:6`) and a tone.
- Output: a campaign in `draft`, capped at 50 people.
- Store: Reach campaigns `[ENHANCEMENT - F1]` (fields in [04-4f.md](04-4f.md#file-where-data-is-saved)).

**S3 `[C]` Find and rank people.**
- Input: the campaign criteria.
- Output: up to 50 ranked people, each with a source label, a source date, a fit score and 1–3 fit reasons.
- Order of sources: mentorshape members first (adults who allow Reach contact), then the licensed provider `[DATA PROVIDER]`, then the public web. LinkedIn is never scraped.
- Code drops: anyone on the global do-not-contact list, anyone this user already contacted, anyone known to be under 18, and members of school orgs.
- Fit reasons are built by code from the criteria each person matched ("Head of AI product, matches your role", "Based in Dubai"). Why code and not `[A]`: every reason must trace to a source field. A template on matched fields cannot invent a fact.
- Store: Reach recipients, status `found` `[ENHANCEMENT - F2]`.
- Code today: matching exists only inside programmes (`generate_match_suggestions` `026_b3_programmes_pairing.sql:96`, `match_pool` view `026:57`). It is programme-scoped and is not reused. `lib/apify.ts:81` runs the `harvestapi/linkedin-profile-scraper` actor and `lib/firecrawl.ts:6` scrapes LinkedIn pages. Reach MUST NOT use either (see [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives)).

**S4 `[H]` Approve the list.**
- Input: the ranked list.
- Output: each person `approved`, `skipped` or `swapped` (a swap pulls the next-ranked person into the list).
- Nothing is enriched or sent before this step.
- Store: Reach recipients `[ENHANCEMENT - F3]`.

**S5 `[C]` Enrich with a verified work email.**
- Input: approved people only.
- Output: a verified work email with its source and date, or `no verified work email` (the person drops out).
- Code rejects personal mail domains and never stores phone numbers.
- Store: Reach recipients `[ENHANCEMENT - F4]`.

**S6 `[A]` Draft the first message and two follow-ups for each person.** Proposed (not in code).
- Input: the campaign, the user's own profile, and the recipient's public facts with their source fields.
- Output: a subject, a first message, two follow-ups, the facts used, and warnings.
- Store: Reach messages, status `draft`, with the original AI text kept `[ENHANCEMENT - F5]`.
- Why code cannot do it: a personal first message must pick the one fact that matters to this person and say the ask in a natural voice. That is drafting, which is judgment.
- Output language (N5): `{message_language}`, chosen per campaign. The recipient reads the message. The UI around the draft follows `profiles.language`.
- Code adds the honest footer after the call (who sent it, that mentorshape helped send it, the opt-out link and the OneLink). The model never writes the footer, so it cannot drop it.

System prompt (Proposed):

```text
You are mentorshape AI. You write one short, honest outreach email from a real person to one professional they want to learn from. The sender will read, edit and approve every word before anything is sent.

Write in {message_language}. If it is "ar", write Modern Standard Arabic that sounds spoken, address the reader directly, keep Western digits, and keep names, company names and emails in their original script.

Rules:
1. Say who the sender is in one sentence, using only the sender facts given.
2. Say why this person, using one or two recipient facts given. Never add a fact that is not in the input. Never imply a shared connection, school or employer unless it is listed in shared_facts.
3. Make exactly one ask: a {ask_minutes}-minute conversation about the sender's goal. Do not ask for a job, a referral or an introduction.
4. First message: at most 120 words. Each follow-up: at most 70 words, adds one new, useful reason or detail, and never guilts the reader.
5. Plain, warm, specific. No flattery beyond the facts, no emoji, no exclamation marks in the subject, no urgency, no "quick question" subject lines.
6. Do not include links, email addresses, phone numbers, signatures, an unsubscribe line or any mention of mentorshape. The app adds the footer.
7. If the recipient facts are too thin to say why this person, write a polite general version and add the warning "thin_facts".
8. Match the requested tone: {tone}.
Return only the JSON object that matches the schema.
```

User prompt (Proposed):

```text
Sender
- name: {sender_name}
- headline: {sender_headline}
- verified affiliation: {sender_affiliation}
- goal in their words: {goal_statement}
- what they want to learn: {learning_focus}

Recipient
- name: {recipient_name}
- role: {recipient_role}
- company: {recipient_company}
- location: {recipient_location}
- is a mentorshape member: {is_mentorshape_member}
- public facts (field, value, source): {recipient_public_facts}
- shared facts with the sender (field, value): {shared_facts}
- why the app picked them: {fit_reasons}

Ask: a {ask_minutes}-minute conversation.
Tone: {tone}
Language: {message_language}
Sender's notes for this draft (may be empty): {user_edit_notes}

Write the subject, the first message and two follow-ups.
```

Output schema (Proposed, Zod-style, no count limits in the schema):

```ts
const ReachDraft = z.object({
  language: z.enum(['en', 'ar']),
  subject: z.string(),
  first_message: z.string(),
  follow_ups: z.array(z.object({
    body: z.string(),
    new_reason: z.string(),          // what this follow-up adds that the earlier ones did not
  })),
  facts_used: z.array(z.object({
    fact: z.string(),
    source_field: z.string(),        // must name a field from recipient_public_facts, shared_facts or the sender block
  })),
  ask: z.string(),                   // the ask as written, for the reviewer
  warnings: z.array(z.enum(['thin_facts', 'language_mismatch', 'sensitive_topic'])),
});
```

Checks in code after the call (not in the schema):
- Exactly 2 follow-ups are kept. With fewer, regenerate once, then show the gap to the user.
- First message 120 words or fewer, each follow-up 70 or fewer. Over the limit: regenerate once, then flag.
- Every `facts_used.source_field` exists in the input. A missing field blocks the draft from being approved until the user edits it.
- The bodies contain no URL, email address or phone number.
- `language` equals `{message_language}`.
- Follow-up timing (day 4 and day 9) is set by code, never by the model.
- On model failure or timeout: show an empty, editable draft with the ask pre-filled. Drafting MUST NOT block the rest of the campaign.

**S7 `[H]` Review, edit and approve each message.**
- Input: each draft (first message and both follow-ups) with the AI badge.
- Output: each message `approved`. The approval binds to the exact text. Any edit after approval clears it.
- Store: Reach messages (approver, time, text fingerprint) `[ENHANCEMENT - F5]`.

**S8 `[C]` Schedule and send within caps.**
- Input: approved first messages.
- Output: emails sent from the user's own Gmail, visible in their Sent folder, each with the code footer (who, mentorshape helped send it, OneLink, one-click opt-out link and a `List-Unsubscribe` header).
- Rules: at most 40 emails a day per user; sends spread across working hours in the recipient's time zone; the do-not-contact list is checked again at send time; a send job MAY run twice without sending twice (N7).
- Store: Reach messages (`sent`, provider message and thread IDs), daily send counter `[ENHANCEMENT - F6]` `[ENHANCEMENT - F13]`.
- Code today: Resend (`lib/email/client.ts:54`) sends from the platform address. It MUST NOT be used for Reach messages, because they must come from the user's own account. LinkedIn sending (flow 187, 25 messages a day, 15 connection notes a week) is P2 `[ENHANCEMENT - F15]`.

**S9 `[C]` Run the follow-up sequence.**
- Input: sent first messages and their approved follow-ups.
- Output: follow-up 1 on day 4 and follow-up 2 on day 9, each inside the daily cap.
- Stop rules: stop on any reply, a no, an opt-out, a booking, a paused or stopped campaign, or a disconnected account. Pause (do not stop) on an out-of-office reply until its return date.
- Store: Reach messages `[ENHANCEMENT - F7]`.

**S10 `[C]` Detect a reply on a Reach thread.**
- Input: new messages on threads Reach started (Gmail, flow 188).
- Output: a reply record, and the sequence is held at once (before classification).
- Store: Reach replies `[ENHANCEMENT - F8]`.
- Dependency: reading replies needs a restricted Gmail scope and Google's security assessment (PRD-03 build notes). Until it is approved, replies go to the user's own inbox and the booking link. `[ASSUMPTION - until the scope is approved, the user marks "They replied" on the person, which stops the sequence; the user must confirm this fallback (README Open items)]`

**S11 `[A]` Classify the reply and draft an answer.** Proposed (not in code).
- Input: the reply text, the message it answers, and the campaign ask.
- Output: one class (`yes`, `later`, `no`, `referral`, `out_of_office`, `opt_out`, `unclear`), the exact words that justify it, dates if given, a referred person if given, a one-line summary for the user, and a draft answer.
- Mapping to the brief's plain names: `yes` = interested, `later` = not now, `opt_out` = opt-out.
- Store: Reach replies `[ENHANCEMENT - F8]`.
- Why code cannot do it: people say yes, no, later and "please remove me" in endless ways, in English, Arabic or both. Keyword rules miss polite refusals and mixed-language replies.
- Output language (N5): `summary_for_user` in `{ui_language}` (the user reads it). `draft_answer` in `{message_language}` (the recipient reads it).
- Safety rules in code: S10 has already held the sequence. `opt_out` and `no` stop the sequence. `opt_out` also adds the person to the global do-not-contact list without waiting for the user. `low` confidence is treated as `unclear`, and the user picks the class.

System prompt (Proposed):

```text
You are mentorshape AI. You read one reply to an outreach email and sort it so the sender knows what to do next. The sender reviews your result before anything is sent.

Classes:
- yes: the person agrees to talk or asks for times.
- later: interested but not now; may name a time to come back.
- no: declines, without asking to be removed.
- referral: points to someone else who could help instead.
- out_of_office: an automatic away or leave reply.
- opt_out: asks not to be contacted again, to be removed or unsubscribed, says the message is spam, or asks where their data came from or for it to be deleted. If a reply is both a no and an opt_out, choose opt_out.
- unclear: none of the above fits with confidence.

Rules:
1. Quote the exact words from the reply that decide the class in evidence_quote. Copy them character for character.
2. Never invent a date, a name or an email. Use null when the reply does not give one.
3. Write summary_for_user in {ui_language}, one sentence.
4. Write draft_answer in {message_language}, under 60 words, polite and short:
   - yes: thank them and say the booking link follows. Write the literal token [BOOKING_LINK] where the link goes.
   - later: thank them and confirm you will come back at the time they named, or in a few months if none.
   - no: thank them briefly. Do not argue or ask again.
   - referral: thank them and ask, once, if they are happy for the sender to mention them.
   - out_of_office, opt_out, unclear: draft_answer is null.
5. No emoji. No mention of mentorshape.
Return only the JSON object that matches the schema.
```

User prompt (Proposed):

```text
Campaign ask: a {ask_minutes}-minute conversation about: {goal_statement}
Sender name: {sender_name}
Message the person is replying to:
{last_sent_message}

Reply received on {received_at}:
{reply_text}
```

Output schema (Proposed):

```ts
const ReachReplyClass = z.object({
  class: z.enum(['yes', 'later', 'no', 'referral', 'out_of_office', 'opt_out', 'unclear']),
  confidence: z.enum(['high', 'medium', 'low']),
  evidence_quote: z.string(),
  later_date: z.string().nullable(),        // ISO date, only if the reply names one
  return_date: z.string().nullable(),       // ISO date for out_of_office, only if given
  referred_person: z.object({
    name: z.string(),
    role: z.string().nullable(),
    company: z.string().nullable(),
  }).nullable(),
  summary_for_user: z.string(),
  draft_answer: z.string().nullable(),
});
```

Checks in code after the call:
- `evidence_quote` MUST be a substring of `reply_text`. If not, treat the result as `unclear`.
- For `opt_out`, `out_of_office` and `unclear`, any `draft_answer` is discarded.
- A referred person's email is never taken from the reply. The referral goes back through S4 and S5 like any other person.
- The literal `[BOOKING_LINK]` token is replaced by code with the user's booking link (S13).
- On model failure: the reply shows as `unclear` with the raw text. The sequence stays held.

**S12 `[H]` Act on the reply.**
- Input: the class, the evidence, the draft answer.
- Output: the user confirms or changes the class, then edits and approves the answer (sent from their Gmail by S8 rules). A referral becomes a new person waiting in S4.
- Store: Reach replies (`class_overridden_by_user`), Reach messages (kind `reply_answer`) `[ENHANCEMENT - F8]`.

**S13 `[C]` Guest booking for the prospect.**
- Input: a `yes`, and the booking link in the approved answer.
- Output: the prospect picks a time without an account. A session (`focuses` `017_collaborations.sql:60`) is created with source `Reach`. The prospect is then invited to claim their own OneLink.
- Store: `focuses`, Reach recipients (`booked`) `[ENHANCEMENT - F9]`.
- Code today: booking needs a signed-in user and an existing collaboration (`app/api/collaborations/[id]/focuses/route.ts:165`). Slots are computed for mentors only (`app/api/mentor/availability/slots/route.ts:38`). Guest checkout and claim are 01's work (Missing in the code map).

**S14 `[C]` Opt-out and data requests.**
- Input: a click on the opt-out link (no sign-in), or an `opt_out` reply.
- Output: the person is on the global do-not-contact list at once and permanently, for every mentorshape user. Pending messages to them are cancelled. The page explains where their data came from (source and date) and offers a data deletion request.
- Store: global do-not-contact list, data requests `[ENHANCEMENT - F10]`.
- Code today: no public route can serve it yet. `proxy.ts:12-33` lists no Reach path, so a cookieless click would redirect to `/sign-in` (system N9).

**S15 `[C]` Abuse limits and auto-pause.**
- Input: sends, bounces, opt-outs and spam reports per campaign and per user.
- Output: daily caps enforced; a campaign auto-pauses at 2 spam complaints; sending pauses when the account needs attention (03 flow 189).
- Store: Reach campaigns (`paused`, reason), daily send counter `[ENHANCEMENT - F13]`.
- `[ASSUMPTION - spam complaints cannot be read from a personal Gmail account; this design counts "Report as spam" on the opt-out page plus replies classed opt_out that say "spam"; the user must confirm (README Open items)]`

**S16 `[H]` Staff review misuse and remove a user.**
- Input: an auto-paused campaign, or a report.
- Output: the user is warned, or Reach is removed from their account.
- Store: Reach entitlement `[ENHANCEMENT - F13]`.

**S17 `[C]` Build the Reach dashboard.**
- Input: recipient states, messages, replies, bookings and charges.
- Output: found, approved, contacted, replied, booked, cost per booked session; pause and stop per campaign.
- Store: read only `[ENHANCEMENT - F11]`.

**S18 `[C]` Bill for Reach.**
- Input: the entitlement and booked sessions.
- Output: a monthly add-on charge or a fee per booked session. **Open decision** (README Open items).
- Store: `subscriptions` (`001_initial.sql:235`) is unused today; the payment provider is still undecided at system level `[ENHANCEMENT - F12]`.

## Recipe summary

| Step | Type | Engine |
|---|---|---|
| S0 Eligibility gate | C | SQL `is_minor`, org type, entitlement, release flag |
| S1 Connect sending account | H | 03 connect screen (Google, Gmail send) |
| S2 Start a campaign | H | Reach setup form |
| S3 Find and rank people | C | Member search, `[DATA PROVIDER]`, public web; rank by criteria match |
| S4 Approve the list | H | Candidate list |
| S5 Enrich work email | C | `[DATA PROVIDER]` verification |
| S6 Draft first message + follow-ups | A | gpt-4o-mini (system default), Proposed prompt |
| S7 Review and approve each message | H | Draft review |
| S8 Schedule and send within caps | C | Gmail API from the user's account, cap counter |
| S9 Follow-up sequence | C | Scheduler with stop and pause rules |
| S10 Detect reply | C | Gmail thread watch (restricted scope) |
| S11 Classify reply + draft answer | A | gpt-4o-mini (system default), Proposed prompt |
| S12 Act on the reply | H | Reach inbox |
| S13 Guest booking | C | Public booking page, `focuses` |
| S14 Opt-out + data requests | C | Public opt-out page, global list |
| S15 Abuse limits + auto-pause | C | Counters, thresholds |
| S16 Staff misuse review | H | Staff action |
| S17 Dashboard | C | Counts |
| S18 Billing | C | Payment provider (undecided) |

**Count: 6 `[H]` steps (S1, S2, S4, S7, S12, S16) and 2 `[A]` steps (S6, S11).** Every send needs a human approval (S7, S12). The model drafts and sorts. It never picks who is contacted, when, or how often.
