# 01 · ICP Profile: mentorshape (umbrella)

> Shared by every sub-feature. Sub-features link here and do not repeat it.
> Sources: [Ideal customer profiles](https://havetml.com/f/J6DA9qkxfh) (19 Oct 2026), [Jobs to be done](https://havetml.com/f/GDkMK2YTEq) (19 Oct 2026), [Competitors, ICP pain points & why they pay](https://havetml.com/f/gdRRKXYCW6).

## Primary ICP

**A UAE university careers or alumni office that already runs mentoring by hand, with one named staff owner, and one faculty or cohort of 100–300 students and 30–60 alumni ready to pilot for one term.**

The office buys. Its students show up as mentees and its alumni supply time as mentors. One partnership brings both sides of the market at once, so it solves the cold start.

| Field | Value |
|---|---|
| Stage | Validation. No paying customer yet. The free one-term pilot is the validation step. |
| Segment | Private and federal UAE universities, 2,000–20,000 students. They teach in English, and many students are Arabic-first. |
| Champion | A career advisor or alumni engagement manager who runs mentoring today with spreadsheets, forms and WhatsApp |
| Economic buyer | Director of Career Services, sometimes co-sponsored by the Director of Alumni Relations |
| Approvers | Student affairs, procurement, IT and data protection (data-sharing agreement) |
| Price hypothesis | Free pilot for one term, then a campus licence. Faculty band USD 8–18k a year. `[ASSUMPTION - validate in 5 to 8 discovery calls before the first pilot is booked]` |
| Disqualifiers | No named day-to-day owner. Wants an alumni CRM, giving or ticketing. Needs LMS, SIS or on-premise hosting before a pilot. Cannot sign a data-sharing agreement within the term. |

## The three sides the product serves

| # | Side | Reader in the prototype | Who pays | Job (When / I want / So I can) |
|---|---|---|---|---|
| 1 | Buyer: careers office (Nora, Rania) | Org admin | The university, annual licence | When a new term starts, I want students verified and paired with alumni quickly, so I can start the programme without weeks of spreadsheets. |
| 2 | Demand: student or recent graduate, 19–26 (Omar, BBA 2027) | Mentee | Nobody; the licence covers them | When I am choosing between paths and everyone gives generic advice, I want to talk to someone who made the move I am considering, so I can decide with real information. |
| 3a | Supply: volunteer alumnus (Hamad) | Mentor | Nobody (volunteer) | When my university asks me to help, I want to say exactly how much time I can give, so I can say yes without it taking over. |
| 3b | Supply: paid mentor (Sara) | Mentor | Mentees pay them through mentorshape | When people ask to "pick my brain", I want one link with clear offers and prices, so I can stop negotiating in DMs. |
| 4 | Supply: AI-native reverse mentor (Dev, 23) | Reverse mentor | Swap, free or paid | When senior people struggle with AI tools I use every day, I want to teach them in exchange for career advice, so I can get access I could not buy. |

## The core job

**Help me make my next move with someone who has already made it, and keep going until it is done.**

AI removes the admin around a human conversation. It never replaces the conversation.

## Triggers

| Side | Trigger that opens the door |
|---|---|
| Careers office | Employability or graduate-outcome numbers due for accreditation, rankings or the board. An alumni engagement target with no cheap way to hit it. Start of a term. |
| Student | Internship and graduate-job season. Choosing a major or specialisation. A first rejection. Seeing a target role change because of AI. |
| Alumnus | A specific, bounded ask from their university ("one 30-minute call in the next three weeks"). |
| Paid mentor | Too many "pick your brain" DMs. No-shows and chasing payment. |

## Forces of progress

| Side | Push | Pull | Anxiety | Habit |
|---|---|---|---|---|
| Student | Generic advice, no network, AI uncertainty | A real person who has done it, and a plan | Wasting someone's time; being judged; cost | Asking friends, YouTube, scrolling LinkedIn |
| Alumnus | Vague asks from the university | A clear, bounded ask with no admin | Time creep; no-shows | Saying "happy to help" and never following up |
| Paid mentor | Scheduling and payment chaos | One link, booking, notes, cycles | Platform fees; losing control of clients | Calendly + Stripe + Google Docs |
| Careers office | Spreadsheets, no outcomes data | Verified pairing and term reports | Data protection; student safety; staff time | The current programme "works well enough" |

Every anxiety above has a guardrail in the product: free intro calls, consent before any recording, approval before any send, the university privacy boundary, and low daily caps on outreach.

## NOT the ICP (now)

| Segment | Why excluded now |
|---|---|
| Secondary-school counsellors, G11–13 (ICP 1b) | Under-18 users rule out recording, Reach and open OneLinks, which cuts the product in half. Kept as a parallel track after one university reference exists. `[ASSUMPTION - university-first replaces plan v0.3's school-first order; the user must confirm before a pilot is booked]` |
| Self-paying career switchers and AI upskillers (ICP 5) | V2. They come after one campus works, and as graduates who keep their account. |
| Companies running reverse mentoring (ICP 6) | Later. Do not sell until two university logos exist. |
| Enterprise HR mentoring RFPs | MentorcliQ and Chronus own this. The sales cycle does not fit a term-long pilot. |
| High-ticket coaching businesses | They want a course shop, not a mentoring loop. |

## Anti-persona

**The catalogue-maximiser.** A buyer or user who wants the biggest open marketplace of mentors ranked by stars, or who wants mass LinkedIn or email automation. ADPList is free with tens of thousands of mentors, and we will not beat free on catalogue size. Reach is approval-first by design. If we design for this person we lose the institution's trust and the privacy boundary.

## Open ICP questions

| Question | Owner | Blocks |
|---|---|---|
| University or school first for the first paid pilot? | The user (product) | Sub-feature 02 pilot shape, 05 consent rules |
| Per-member or flat campus price, and at what number? | The user | 02 billing (U18, P2) |
| Are under-18 students in the pilot cohort? | The user, with the university | 01 age gate, 03 recording, 04 Reach |
| Which UAE university first, and who is the champion? | The user | Pilot start date |
