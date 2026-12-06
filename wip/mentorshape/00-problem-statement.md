# 00 · Validated Problem Statement: mentorshape (umbrella)

> For the ICP in [01-icp.md](01-icp.md). Shared by every sub-feature.

## The problem

Advice is easy to get once and hard to turn into progress.

**For the careers office:** mentoring runs on spreadsheets, forms and WhatsApp groups. Nobody knows whether pairs ever met. At the end of term there is nothing to report beyond "we ran an event".

**For the student:** they do not know whom to ask or what to ask. They fear wasting a senior person's time. A week after the call they have forgotten what was said.

**For the mentor:** scheduling, context-switching and note-taking eat the time. They help once and stop.

### Today's broken lifecycle (one university programme, one term)

| # | Step | What happens today | Where it breaks |
|---|---|---|---|
| 1 | Recruit | Staff email a stale alumni list and a student sign-up form | Alumni say yes once, then go quiet because the ask is vague |
| 2 | Verify | Staff check names against the roster by hand | Slow. Students wait weeks. Some never finish the profile. |
| 3 | Pair | Staff match in a spreadsheet by gut feel | No reasons recorded. Declined pairs are lost. |
| 4 | Introduce | Staff send intro emails one by one | Nobody knows who replied |
| 5 | Schedule | Student and mentor go back and forth on WhatsApp or email | Many pairs never meet |
| 6 | Meet | Zoom or Meet with no context | The mentor starts cold. The student takes notes instead of listening. |
| 7 | Follow through | Nothing. Maybe a Google Doc. | Advice is forgotten in a week. No next session is planned. |
| 8 | Report | Staff count event sign-ups | No evidence of sessions held or outcomes |

The loop crosses LinkedIn, Calendly, Zoom, Google Docs and WhatsApp, and breaks between every tool.

## Why workarounds fail

| Workaround | Why it fails |
|---|---|
| **Manual** (spreadsheet + email + WhatsApp) | Lossy at every hand-off. No record of whether a pair met. Staff hours scale linearly with pairs. |
| **Open marketplace** (ADPList, MentorCruise, Topmate) | No university workspace, no verified affiliations, no term report. ADPList's own guide says it is "session-based, with no assigned curriculum or guaranteed long-term pairing". No Arabic found. |
| **Alumni CRM** (PeopleGrove, Graduway) | Desktop-first portals that students do not finish. A PeopleGrove customer: "it's just another website when it comes to student users." Graduway reviewers cite weak reporting. Priced for enterprise. |
| **Notetaker** (Fireflies, Granola) | Writes notes, but not steps tied to a goal, and nothing brings the pair back next week |
| **"Later"** | The term ends before anyone builds a process. The report is due anyway. |

## Evidence

| Strength | Claim | Source |
|---|---|---|
| Strong | Marketplaces end at the call, with no long-term pairing | ADPList's own guide (quoted in [competitors](https://havetml.com/f/gdRRKXYCW6)) |
| Strong | Students do not register or complete profiles in institutional portals | PeopleGrove customer review, Capterra AU (quoted in [competitors](https://havetml.com/f/gdRRKXYCW6)) |
| Strong | Our own earlier build had no working safeguarding gate for minors (ConsentGate unmounted) | [Persona analysis](https://havetml.com/f/42dsQ3U4Ed), 2 Sep 2026 |
| Moderate | Students are anxious about AI and their first job | Handshake: 61% of the Class of 2026 pessimistic (Jul 2025), 62% in Mar 2026; about half blame generative AI. US data. |
| Moderate | Alumni drop off because the ask is vague | Graduway users say they "need to find a hook" (competitor doc) |
| Moderate | Careers offices have nothing to report beyond events | ICP doc, from desk research, not interviews |
| To validate | Students forget advice within a week | `[ASSUMPTION - rate "minimise the chance of forgetting what was agreed" in 8 student interviews before the beta]` |
| To validate | A careers office will pay USD 8–18k a year after a free term | `[ASSUMPTION - test in 5 to 8 discovery calls with UAE careers directors]` |
| To validate | Alumni will give "one 30-minute call in three weeks" when the university asks | `[ASSUMPTION - measure invite-to-yes rate in the first pilot cohort]` |
| To validate | Reverse mentoring works as a habit (AI skills for career advice) | `[ASSUMPTION - test with one cohort before marketing it]` |
| To validate | Mentors will confirm AI notes within 24 hours | `[ASSUMPTION - measure in Phase 0 internal sessions]` |

No customer interviews have been run yet. Most demand-side claims are from desk research. The JTBD interview guide (8 students, 5 alumni, 3 paid mentors, 3 careers staff, at least 2 UAE universities) is the validation plan.

## One sentence

**For UAE university careers offices and their students and alumni, mentoring advice rarely turns into progress, because the loop breaks across five tools and nobody owns the follow-through. We give them one link, one booking, AI notes with steps, a weekly streak and a term report, so that pairs actually meet, act on the advice and come back, and the office can prove it.**

## What success removes

- For staff: the end-of-term scramble to show that the programme did anything.
- For students: the "what did they tell me again?" moment a week after the call.
- For mentors: the admin that makes them stop after one call.
