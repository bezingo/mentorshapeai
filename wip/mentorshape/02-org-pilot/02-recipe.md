# 02 · Standardized Recipe: University and org pilot (02-org-pilot)

> Slice of the [macro recipe](../02-recipe.md): Stage A (A1, A2), B3, Stage C programme route (C1, C2, C3, C5) and Stage F (F1).
> Who and why: [../01-icp.md](../01-icp.md) and [../00-problem-statement.md](../00-problem-statement.md).
> Requirement IDs (F1 to F18) are in [03-prd.md](03-prd.md). Code anchors are on branch `cursor/m0-school-pilot-mvp-7931` at commit `16508a7`. Migrations are written `NNN:line` and live in `supabase/migrations/`.
>
> Tags: `[H]` human, `[C]` deterministic code, `[A]` agentic (LLM). Rule 5: the model is only for judgment. Scoring, ranking, routing, counting and sending are code.

## The chain

### Part 1 · Get the university in

**S1 `[H]` A careers staff member requests a pilot.** (before macro A1)
- Input: university name, faculty, contact name, work email, preferred term, and org type (university or school).
- Output: a pilot lead.
- Store: none today. `[ENHANCEMENT - F1]` A pilot lead store (fields in [04-4f.md](04-4f.md#file-where-data-is-saved)).
- Code: the only page is `app/(marketing)/for-schools/page.tsx:20`. Its calls to action are `mailto:` links (`:140`, `:324`). There is no For-universities page and no form.

**S2 `[C]` Store the lead and tell the team.** (before macro A1)
- Input: the S1 form.
- Output: one lead row, an email to the mentorshape team, and a confirmation email to the requester in their language (N5).
- Code: missing. `[ENHANCEMENT - F1]`

**S3 `[H]` Staff create the org workspace.** (macro A1)
- Input: name, crest, type (university or school), email domains.
- Output: one `organizations` row (`001:97`, extended at `021:10-16`, `025:14-22`, `024:54`) and an `org_members` row with role `owner` (`001:195`).
- Code: `app/api/org/workspace/route.ts:73` (insert at `:112`, owner at `:135`), page `app/dashboard/org/workspace/page.tsx:26`.
- Gap: `org_type` defaults to `school` (`024:54`). A university that skips the field becomes a school with minor rules. `[ENHANCEMENT - F2]`

**S4 `[C]` Verify that the org owns each email domain.** (macro A1)
- Input: a domain such as `dunes.ac.ae`, and a method: a DNS TXT record, or a confirming email to a staff address at that domain.
- Output: the domain moves from "claimed" to `verified_domains` with `domain_verified_at` (`025:16-18`).
- Code: the columns exist and nothing writes them. Today any admin can type any domain into `allowed_domains` (`app/api/org/workspace/route.ts:189`), and members with that domain are auto-verified (`app/api/org/affiliations/route.ts:130-143`). `[ENHANCEMENT - F2]`
- Rule: until a domain is verified, it MUST NOT auto-verify anyone and MUST NOT be used for code verification (S8).

**S5 `[H]` The owner adds staff and gives each a role.**
- Input: a staff email and a role: owner, admin, career office or faculty (enum values at `024a`).
- Output: `org_members` row.
- Code: invites accept a `role` (`app/api/org/invites/route.ts:101`). Faculty scoping to one programme is missing. `[ENHANCEMENT - F3]`
- Gap: the dashboard, term report, CSV import and pair creation accept only `role = 'admin'` (`app/api/counselor/dashboard/route.ts:37`, `app/api/counselor/reports/term/route.ts:31`, `app/api/counselor/csv-import/route.ts:44`, `app/api/counselor/pairs/route.ts:155`). The person who created the workspace is `owner`, so they are locked out of their own dashboard. `[ENHANCEMENT - F3]`

**S6 `[C]` Import the roster and send invites.** (macro A2)
- Input: a CSV of students and alumni (email, name, role, year), and the language for each invite.
- Output: one invite per row, an EN or AR invite email, an invite link and a QR code for events.
- Code: parser `lib/csv/participant-parser.ts:54` (row schema at `:15`). Import `app/api/counselor/csv-import/route.ts:25` writes pending `org_members` rows with `invited_email` (`:149-157`) and **sends no email**. A separate route sends email invites into `org_invites` (`app/api/org/invites/route.ts:93`, send at `:192`, at most 100 per batch at `:107`) with the EN/AR template `lib/email/templates.ts:350`. Invite link code: `025:19`. `[ENHANCEMENT - F4]`
- Bounces: the list can show "Bounced" (`app/dashboard/org/invites/page.tsx:115`), but nothing writes `bounced_at` (`025:45`). There is no Resend webhook. `[ENHANCEMENT - F4]`

### Part 2 · Verify who belongs

**S7 `[H]` A member claims an affiliation.** (macro B3)
- Input: the org, then kind (student, alumni or staff), programme and graduation year.
- Output: `affiliations` row with status `pending` (`025:75`).
- Code: the API exists (`app/api/org/affiliations/route.ts:88`), but no screen calls it. The onboarding org step only takes an invite code (`components/onboarding/org-join-step.tsx:75` → `app/api/org/invites/claim/route.ts:6`). `[ENHANCEMENT - F5]`

**S8 `[C]` Verify by a code sent to a university email.** (macro B3)
- Input: a university email on a verified domain.
- Output: a 6-digit code by email (EN/AR), then status `verified` on a correct code.
- Store: `verification_codes` (`025:122`), unused today. `[ENHANCEMENT - F6]`
- Today the API auto-verifies when the sign-in email's domain matches, with no code (`app/api/org/affiliations/route.ts:130-143`).

**S9 `[H]` Staff review the queue for members without a university email.** (macro B3)
- Input: pending affiliations with evidence (a file or a note).
- Output: verified or rejected. A rejection carries a reason that is sent to the member.
- Code: queue page `app/dashboard/org/affiliations/page.tsx:31`, bulk approve `:81` → `app/api/org/affiliations/bulk-verify/route.ts:6`. Single reject stores `rejection_reason` (`app/api/org/affiliations/[id]/verify/route.ts:66-67`) but sends nothing. Bulk reject stores no reason (`app/api/org/affiliations/bulk-verify/route.ts:60-67`). `[ENHANCEMENT - F6]`

**S10 `[C]` Show the badge.** (macro B3)
- Input: verified affiliations.
- Output: the cached list `profiles.verified_affiliations` (`025:314`) via `refresh_verified_affiliations` (`025:320`) and the trigger `refresh_affiliations_on_verify` (`025:353`). The OneLink renders it (`app/m/[handle]/public-profile-content.tsx:396`, component `components/ui/verified-badge.tsx:27`) when `affiliations_public` is true (`027:15`).
- Gaps: no "Pending" state, no badge on mentor cards or session cards, and no screen to hide it (`affiliations_public` is never written by the UI). `[ENHANCEMENT - F7]`

### Part 3 · Programmes and pairing

**S11 `[H]` Staff create a programme.**
- Input: name, length (1, 3 or 6 months), capacity per mentor, eligibility, and whether students apply.
- Output: `programs` row (`001:202`, `026:41-45`) and optionally `program_cycles` (`028:10`).
- Code: `app/api/counselor/programs/route.ts:43`, page `app/dashboard/counselor/programs/page.tsx:45`. Length, eligibility and application are missing. `[ENHANCEMENT - F9]`

**S12 `[H]` Verified students and alumni join the programme** from the org hub or from an invite.
- Output: `program_participants` row (`001:212`).
- Code: CSV import can add participants (`app/api/counselor/csv-import/route.ts:138`). There is no hub and no join button. `[ENHANCEMENT - F9]` `[ENHANCEMENT - F11]`

**S13 `[C]` Score and rank candidate mentors.** (macro C1)
- Input: mentee goal categories, language, mentor offers, mentor capacity, programme.
- Output: ranked rows of mentee, mentor, `match_score` and reason keys.
- Code: `generate_match_suggestions` (`026:96`). Score at `026:158-162`. Reason keys at `026:164-169`: `goal_match`, `language_match`, `capacity_available`, `programme_match`. Called by `app/api/counselor/matches/suggestions/route.ts:40`.
- Stays `[C]`. Ranking must be repeatable and explainable to staff.
- Gaps, all `[ENHANCEMENT - F10]`:
  - `goal_match` compares goal categories (`finance`, `career`, and so on, `024:63`) with offer types (`free_collab`, `paid_consult`, `digital_product`, `001:154`), at `026:159`. These sets never overlap, so `goal_match` never fires.
  - A pair that someone declined can be proposed again. The pool only excludes mentees with a non-declined match (`026:128-133`). Nothing excludes the declined mentor for that mentee.
  - The PRD inputs (role history, industry, programme, year, availability) are not used.
  - Minors without guardian consent are not held out (N2.4).

**S14 `[A]` Write 1 to 3 human reasons for each suggested pair.** (macro C2)
- Input: the matched features from S13, plus an allow-list of profile fields for both people, plus the reader's language.
- Output: 1 to 3 short reasons, each citing the fields it used.
- Store: `matches.reasons` (`026:10`) holds the keys today. `[ENHANCEMENT - F10]` Store reason texts per language with their source (AI or template).
- Code today: none. The UI turns the keys into fixed labels such as "Goal Match" (`app/dashboard/counselor/programs/[id]/matches/page.tsx:112-119`).
- **Why code cannot do it:** the step chooses which of many overlaps matter to this student's goal ("moved from analyst to PM" matters more than "both speak English" for a student aiming at PM) and says it in plain words in English or Arabic. A template can only list which rules fired.
- Full prompt and schema: [S14 detail](#s14-detail-match-reasons-writer) below.

**S15 `[H]` Staff review the suggestions.** (macro C3)
- Input: ranked suggestions with reasons.
- Output: a swap, an approval of one pair, or an approval of all. Each approved pair gets `matches.status = 'approved'` and `approved_by` (`026:11`).
- Code: `app/api/counselor/matches/approve/route.ts:7` does this, including a `swap` action. **But the review screen does not call it.** It posts each pair to `app/api/counselor/pairs/route.ts:136`, which inserts the match as `confirmed` (`:306-312`) and creates an active collaboration at once (`:328`). That skips the both-accept rule and drops the reasons. `[ENHANCEMENT - F10]`

**S16 `[C]` Send intros in bulk, in each person's language.** (macro C3)
- Input: approved pairs.
- Output: an intro email to each side in their language (EN/AR) with the reasons, `match_intros` rows (`026:187`), status `intro_sent`.
- Code: `app/api/counselor/matches/intro/route.ts:81` (sends at `:150` and `:179`, status at `:197-203`). No screen calls it. The email has no reasons today. `[ENHANCEMENT - F10]`

**S17 `[H]` Both people accept, or one declines.** (macro C5)
- Code: `app/api/matches/[id]/respond/route.ts:6`, page `app/dashboard/matches/[id]/respond/page.tsx:26`.
- Gap: a decline only changes the status when a reason is given (`app/api/matches/[id]/respond/route.ts:67-70`). A decline without a reason leaves the pair stuck. `[ENHANCEMENT - F10]`

**S18 `[C]` Start the collab, or return the pair to the pool.** (macro C5)
- Both accept: the trigger `trigger_match_both_accept` (`026:251`, function `026:213`) sets `accepted` and creates the `collaborations` row (`001:107`).
- One declines: the status becomes `declined`, the mentee returns to the pool (`match_pool` view, `026:57`), and that mentor is never suggested to that mentee again in this programme. `[ENHANCEMENT - F10]`

### Part 4 · Prove it

**S19 `[C]` Build the org dashboard, counts only.** (macro F1)
- Input: affiliations, invites, matches, collaborations, session status and duration, goal progress flags.
- Output: verified members, active pairs, sessions held, goals progressing, alumni hours, by cohort. Plus the week-3 check: if under 30% of pairs have met by week 3, show the stop-rule warning.
- Code: page `app/dashboard/counselor/page.tsx:90`, API `app/api/counselor/dashboard/route.ts:9`.
- Gap: the API returns more than counts: goal titles with names (`:187-199`), overdue step titles with assignee names (`:139-155`). That breaks the privacy boundary (N1). No alumni hours, no cohort split, no week-3 check. `[ENHANCEMENT - F12]` `[ENHANCEMENT - F13]`

**S20 `[C]` Build the term report as a one-page PDF and a CSV.** (macro F1)
- Input: the same counts as S19 for a date range, plus outcomes that members chose to report.
- Output: a PDF and a CSV, and a `term_report_generated` event.
- Code: API `app/api/counselor/reports/term/route.ts:9`, page `app/dashboard/counselor/reports/term/page.tsx:49`.
- Gaps, all `[ENHANCEMENT - F13]` `[ENHANCEMENT - F14]`:
  - The API reads `focus_grades` with the service role (`:87-90`) and writes per-pair average usefulness and honesty ratings with both names into the JSON and CSV (`:167-182`, `:203-235`). That is individual feedback. It MUST go.
  - The page reads `report.stats` (`page.tsx:165`), but the API returns `summary` (`route.ts:237-242`). The page cannot render.
  - There is no PDF.

## S14 detail: match reasons writer

**Status: Proposed (not in code).** Prior design text in `docs/ai-prompts.md:225` ("Matching Agent (Org-Level)") asks the model to propose and score matches. This recipe does **not** follow that. Ranking stays in SQL (S13). The model only writes the reasons for pairs that code already ranked. That keeps the order repeatable and lets staff see why a pair is first without trusting a model's score. `docs/ai-agents.md:149` lists "Explanation of match" as an output; S14 is that output.

**Engine:** OpenAI `gpt-4o-mini`, temperature 0, same stack as `lib/ai/goal-shaper.ts:131` (LangChain `ChatOpenAI`). `[ASSUMPTION - a 10 second timeout per pair is enough; measure p95 on the golden set before the beta]`

**When it runs:** after S13 returns, once per suggested pair and reader language. It runs in the background. The template reasons show first and are replaced when the AI reasons arrive. The result is cached by mentee, mentor, a hash of the input fields, and language. It runs again only when staff swap a mentor or a cited field changes.

**Languages (N5):** staff see reasons in the staff member's language. Each intro email carries reasons in the recipient's language. So one pair can need an `en` call and an `ar` call.

**Input allow-list (N1, N2.5).** Only these fields go into the prompt, and only when the member has filled them:
- Mentee: `goal_field`, `goal_timeline`, `programme`, `graduation_year`, `languages`, `availability_summary`.
- Mentor: `current_role`, `role_history` (titles and years, no employer text beyond what the mentor made visible), `industry`, `topics`, `programme`, `graduation_year`, `languages`, `capacity_left`.
- Matched features: the reason keys from `026:164-169` plus any new keys S13 adds.
- Never: notes, transcripts, recordings, messages, feedback, date of birth, guardian status, or free-text goal statements. `[ASSUMPTION - the user must confirm that a goal's field and timeline may be shown to staff inside a reason; see README Open items]`

### System prompt (verbatim, proposed)

```text
You write short reasons that explain why a mentor was suggested for a student in a university mentoring programme. Staff read the reasons before they approve a pair. The student and the mentor read them in their introduction email.

Rules:
- Write 1 to 3 reasons. Each reason is one short phrase of at most 90 characters.
- Use only the facts in MENTEE and MENTOR. Never add an employer, job title, year, skill, place or achievement that is not there.
- Prefer the overlaps that matter most for the student's goal: a move the mentor has made that the student wants to make, the same programme, the same field, a shared language, time available this term.
- Name concrete things, such as "Moved from analyst to product manager". Do not write labels such as "Goal match".
- Write in a neutral third person about the mentor and the shared facts. Do not address the reader as "you", because staff, the student and the mentor all read the same reasons. Do not use either person's name.
- Do not rank, score or compare mentors. Do not judge either person.
- Never mention age, gender, nationality, religion, family, health or appearance.
- You are not given any session notes, messages or feedback. Never refer to them.
- For each reason, list in "cites" the exact field keys you used, for example "mentor.role_history".
- Write every reason in the language given in READER_LANGUAGE. "en" means English. "ar" means Modern Standard Arabic that sounds spoken, not translated. Keep personal names, employer names and programme names as written. Use Western digits 0-9.
- If no fact supports a useful reason, return an empty list.
```

### User prompt (verbatim, proposed)

```text
READER_LANGUAGE: {reader_language}
PROGRAMME: {programme_name}

MATCHED_FEATURES (computed by the ranking code; each one is true for this pair):
{matched_features_json}

MENTEE (student) fields:
{mentee_fields_json}

MENTOR (alumnus) fields:
{mentor_fields_json}

Return JSON only, in this shape:
{"reasons": [{"text": "Moved from analyst to product manager", "cites": ["mentor.role_history", "mentee.goal_field"]}]}
```

### Output schema (Zod style)

```ts
const MatchReasonSchema = z.object({
  text: z.string(),
  cites: z.array(z.string()),
})

const MatchReasonsSchema = z.object({
  reasons: z.array(MatchReasonSchema),
})
```

No `.min`, `.max` or `.length` on arrays or numbers. Code enforces these after the call:

1. Trim each `text`. Drop a reason whose `text` is empty or longer than 90 characters.
2. Drop a reason whose `cites` is empty, or that cites a key not present and non-empty in the input. This is the no-invented-facts guard.
3. Drop a reason in the wrong script (Arabic letters missing when `reader_language` is `ar`, or present when it is `en`, except inside names).
4. Keep the first 3.
5. If none are left, or the call fails or times out, use the **fallback**: the template labels for the S13 keys in the reader's language, as today (`app/dashboard/counselor/programs/[id]/matches/page.tsx:112-119`). Mark the source `template` so the screen can say "Reasons by rules".
6. Log `match_reasons_source` (ai or template) and the number of dropped reasons for the §9 eval.

### Example

Input (abridged): mentee `goal_field: "product management"`, `programme: "BBA"`, `languages: ["ar","en"]`; mentor `role_history: ["Analyst 2015-2019", "Product manager 2019-now"]`, `programme: "BBA"`, `graduation_year: 2015`, `languages: ["ar","en"]`.

Expected `en`: "Moved from analyst to product manager" (cites `mentor.role_history`, `mentee.goal_field`) · "Same BBA programme, class of 2015" (cites `mentor.programme`, `mentee.programme`, `mentor.graduation_year`) · "Speaks Arabic and English" (cites `mentor.languages`, `mentee.languages`).
Expected `ar`: "انتقل من محلل إلى مدير منتج" · "نفس برنامج بكالوريوس إدارة الأعمال، دفعة 2015" · "يتحدث العربية والإنجليزية".

## Recipe summary

| Step | Type | Engine | Macro step | PRD |
|---|---|---|---|---|
| S1 Request a pilot | H | For-universities form | before A1 | F1 |
| S2 Store lead, notify | C | Route handler, Resend | before A1 | F1 |
| S3 Create workspace | H | Org admin | A1 | F2 |
| S4 Verify domain | C | DNS TXT lookup or staff email confirm | A1 | F2 |
| S5 Add staff roles | H | Org owner | A1 | F3 |
| S6 Import roster + invite | C | CSV parser, Resend, bounce webhook | A2 | F4 |
| S7 Claim affiliation | H | Member | B3 | F5 |
| S8 Verify by email code | C | `verification_codes`, Resend | B3 | F6 |
| S9 Review queue | H | Org admin | B3 | F6 |
| S10 Show badge | C | Trigger + cache, OneLink | B3 | F7 |
| S11 Create programme | H | Org admin | before C1 | F9 |
| S12 Join programme | H | Member, org hub | before C1 | F9, F11 |
| S13 Score + rank | C | SQL `generate_match_suggestions` | C1 | F10 |
| S14 Write reasons | A | gpt-4o-mini (proposed) | C2 | F10 |
| S15 Review, swap, approve | H | Org admin | C3 | F10 |
| S16 Bulk intros EN/AR | C | Resend, `match_intros` | C3 | F10 |
| S17 Accept / decline | H | Mentee and mentor | C5 | F10 |
| S18 Start collab or return to pool | C | Trigger `026:251` | C5 | F10 |
| S19 Dashboard counts | C | SQL counts | F1 | F12, F13 |
| S20 Term report PDF + CSV | C | SQL counts, PDF render | F1 | F13, F14 |

Alumni-first Discover (F8) is a ranking rule inside 01's Discover (01·F17), so it is not a separate step here.

**Count: 9 `[H]` steps (S1, S3, S5, S7, S9, S11, S12, S15, S17), 1 `[A]` step (S14), 10 `[C]` steps.** The model only writes reasons. Ranking, verification, sending and every number the org sees stay deterministic.
