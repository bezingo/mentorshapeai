---
slug: 05-arabic-rtl
umbrella: mentorshape
backlog_item: none yet [ASSUMPTION - the mentorshape repo has no backlog file; create one when the SDD process is adopted]
status: PCP ready for review (DoR PASS)
owner: Hassanain (product)
updated: 2026-12-06
---

# 05 · Arabic and right to left

Every launch-slice screen, OneLink page, email and AI output works in Arabic, right to left, as well as in English, from one codebase and one string catalogue. The language is picked on the first visit, saved to `profiles.language`, and rendered by the server, so the page never flashes in the wrong direction. Latin names, handles, emails and URLs are isolated inside Arabic text. Every `[A]` step appends one shared language rule, and code checks the output language, so each reader gets AI output in their own language. In a mixed Arabic and English session, both people get notes with the same steps, owners and dates, in their own language. This slice is cross-cutting: it owns system requirement N5. Today 18 of 48 app pages use the catalogue, the root layout hard-codes `lang="en"`, the choice lives only in localStorage, and no prompt mentions language.

Inherits the problem from [../00-problem-statement.md](../00-problem-statement.md) and the ICP from [../01-icp.md](../01-icp.md). Source: [PRD-05](https://havetml.com/f/DSyUp6U6Jn), flows 126 and 196–198.

## Files

| File | What it holds |
|---|---|
| [02-recipe.md](02-recipe.md) | 17 steps (R1–R17), the shared language fragment, the existing `[A]` prompts it attaches to, and the proposed per-reader notes prompt |
| [03-prd.md](03-prd.md) | F1–F16 (L1–L11 renumbered, plus 5 new), N5.1–N5.7, edge cases, metric, `gs-arabic-output-v1`, anti-objectives |
| [04-4f.md](04-4f.md) | File, Fire, Flow, Frame for language |
| [05-prototype/](05-prototype/README.md) | Clickable EN/AR prototype with 10 flows |

## Definition of Ready

| # | Question | Answered by |
|---|---|---|
| 1 | Who is this for? | [../01-icp.md](../01-icp.md); prototype readers in [03-prd.md §4](03-prd.md#4-users) |
| 2 | What problem, and how do we know it is real? | [../00-problem-statement.md](../00-problem-statement.md); slice evidence in [03-prd.md §5.1](03-prd.md#51-functional) "Code today" (measured coverage) |
| 3 | What does the experience look like? (clickable) | [05-prototype/index.html](05-prototype/index.html), flows in [05-prototype/README.md](05-prototype/README.md#flows), all 10 run on 2026-12-06 |
| 4 | Which steps are human vs agentic, where are the prompts? | [02-recipe.md](02-recipe.md): 4 `[H]`, 2 `[A]` (R12 fragment, R14 per-reader notes), prompts and schemas inline |
| 5 | Where is data saved? | [04-4f.md §File](04-4f.md#file-where-data-is-saved); not a data source ([03-prd.md §6.1](03-prd.md#61-connector-checks)) |
| 6 | What triggers it? | [04-4f.md §Fire](04-4f.md#fire-what-triggers-it) |
| 7 | How does the workflow run? | [04-4f.md §Flow](04-4f.md#flow-how-it-runs) |
| 8 | How is output surfaced? | [04-4f.md §Frame](04-4f.md#frame-how-output-is-surfaced) |
| 9 | What metric proves it works + threshold? | [03-prd.md §9](03-prd.md#9-metric-that-matters-and-eval): Arabic launch-slice completeness 100% before the beta; `gs-arabic-output-v1` gates |
| 10 | What are we deliberately NOT building? | [03-prd.md §10](03-prd.md#10-objectives-and-anti-objectives) |

**Grade: PASS.** All 10 rows are answered from the files. The prototype is clickable and every flow reaches its end state at 375 px and at desktop width. The open items below are product decisions. They change defaults, not whether the slice can be specified. Two of them (items 6 and 7) set defaults that the recipe already marks `[ASSUMPTION]`.

## Open items (only the user can decide)

| # | Question | Owner | Blocks |
|---|---|---|---|
| 1 | Arabic at launch or in V2? Flows & Features §17 leaves it open. PRD-05 recommends launch for the UAE pilot. The umbrella PRD marks 05 "Required for the beta". | Hassanain (product) | Release phase of F1–F7, F12, F13, F15, F16 |
| 2 | Who reviews Arabic copy: an in-house native writer, or the partner university? | Hassanain, with the partner university | N5.3, the §9 gate |
| 3 | Offer Eastern Arabic digits as an opt-in setting? (Western digits by default is decided by the source.) | Hassanain | Nothing in this milestone |
| 4 | Show Hijri dates anywhere? (Not in the source.) | Hassanain | Nothing in this milestone |
| 5 | When people speak Gulf dialect, should AI notes be written in dialect or in Modern Standard Arabic? Quotes stay word for word either way. (UI copy is Modern Standard Arabic, decided by the source.) | Hassanain, with the copy reviewer | `{mixed_language_policy}` wording, `gs-arabic-output-v1` reference notes |
| 6 | Default notes language: the reader's app language (umbrella §8 and N5), or the language spoken (PRD-05 L9: "notes stay in the language spoken unless asked"; school pilot plan: "Notes stay in the language written")? This PCP assumes the reader's app language. | Hassanain | F9, F14 default |
| 7 | In a mixed session, which version is the original that the other is rendered from? This PCP assumes the mentee's notes language (R14). | Hassanain | R14 |
| 8 | Shared steps between readers of two languages: store a title in each language (assumed here), or one title in the language of whoever confirmed it? | Hassanain | F14, the digest, the goal plan |
| 9 | Charts in Arabic: time axis from the right, or keep left to right and say so? (The source QA checklist asks to pick one.) | Hassanain, with design | N5.2, org dashboard and term report charts |
| 10 | A OneLink published in one language: show the whole page in that language, buttons included (assumed from the persona analysis)? | Hassanain | F8 |

## Code facts that contradict or sharpen the umbrella

- The umbrella lists the match intro and guardian consent emails as working "EN/AR". Both read a `locale` field that `profiles` does not have (the column is `language`, `022:6`): `app/api/counselor/matches/intro/route.ts:114-115` and `app/api/guardian-consent/route.ts:122`. The guardian email always falls back to English. The intro select likely fails `[ASSUMPTION - confirm with one call against staging]`.
- `focus_summaries.focus_id` is `UNIQUE` (`017:126`), so the umbrella edge case "a mixed session produces notes in each reader's language" needs a new store.
- The umbrella edge case (notes in each reader's language) and PRD-05 L9 (notes stay in the language spoken) disagree. See open item 6.
- `styles/mentorshape-theme.css:309` says layout "already uses logical properties throughout". A grep finds 392 physical direction classes against 101 logical ones in `app/` and `components/`.
- The code map's voice placeholder anchor `app/api/voice/route.ts:95` sits inside a JSON response. The placeholder is at `:86` and the canned replies are at `:134`.
