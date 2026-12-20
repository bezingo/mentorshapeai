'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { animate, inView, stagger } from 'motion'
import './landing-v6.css'

interface GoalExample {
  id: string
  tabNum: string
  tabLabel: string
  person: string
  question: string
  reply: string
  nextStep: string
  inviteDraft: string
  bring: string
  photo: string
  alt: string
}

const GOAL_EXAMPLES: GoalExample[] = [
  {
    id: 'goal-0',
    tabNum: '01',
    tabLabel: 'Build a portfolio',
    person: 'Sara · Product designer',
    question: 'Which project should I show first?',
    reply:
      'I’d open with the project where you can explain a difficult decision. A hiring manager can see how you think.',
    nextStep: 'Write two sentences about the trade-off behind the first project.',
    inviteDraft: 'I can help you choose the first project for your portfolio. Bring two examples.',
    bring: 'Two projects and the job description',
    photo: '/landing/v6-12-345041afe1.jpg',
    alt: 'Portfolio review conversation',
  },
  {
    id: 'goal-1',
    tabNum: '02',
    tabLabel: 'Find my first job',
    person: 'Omar · Hiring manager',
    question: 'How do I talk about experience if I’ve never had a job?',
    reply:
      'Tell me about a time you solved a problem for a group. What did you personally change?',
    nextStep: 'Practise one interview answer using a university project.',
    inviteDraft:
      'I can listen to one practice answer. Bring a job description and a project you worked on.',
    bring: 'A job description and a project you worked on',
    photo: '/landing/v6-13-13e7a4293a.jpg',
    alt: 'Interview preparation session',
  },
  {
    id: 'goal-2',
    tabNum: '03',
    tabLabel: 'Make a short film',
    person: 'Nour · Film editor',
    question: 'Should I open with the interview or the street scene?',
    reply:
      'The street scene made me wonder who was about to walk through the door. Try letting that question hang before the interview.',
    nextStep: 'Cut a 15-second opening without dialogue.',
    inviteDraft: 'I can help you test an opening scene. Bring a 15-second clip.',
    bring: 'A 15-second clip from your film',
    photo: '/landing/v6-14-60653f689f.jpg',
    alt: 'Short film editing review',
  },
]

const STORY_SCENES = [
  {
    tab: '01　The first draft',
    photo: '/landing/v6-06-2bfa06508c.jpg',
    alt: 'The first sketch',
    role: 'Architecture student',
    quote: '“I put eight drawings on the first page. How do I know which one deserves the space?”',
    cta: 'The question →',
  },
  {
    tab: '02　The question',
    photo: '/landing/v6-07-c5be2b0e34.jpg',
    alt: 'A model review',
    role: 'Architect',
    quote: '“Where did you change your mind? Show me the drawing that made you move the entrance.”',
    cta: 'The revision →',
  },
  {
    tab: '03　The revision',
    photo: '/landing/v6-08-a78a3aa047.jpg',
    alt: 'Pinning up ideas',
    role: 'Architecture student',
    quote:
      '“I put the original sketch beside the new entrance. Now I can explain why I moved it into the shade.”',
    cta: 'Pass it on →',
  },
  {
    tab: '04　Pass it on',
    photo: '/landing/v6-09-781bff214d.jpg',
    alt: 'Reading the plan',
    role: 'Student to peer',
    quote:
      '“When a classmate asked which drawing to keep, I asked them to show me the decision behind it.”',
    cta: 'Try your own session ↗',
  },
]

type DemoStep =
  | null
  | { kind: 'question' }
  | { kind: 'reply' }
  | { kind: 'next-step' }
  | { kind: 'pass-it-on' }
  | { kind: 'offer-draft' }
  | { kind: 'offer-preview'; text: string }
  | { kind: 'campus' }

declare global {
  interface Window {
    mentorField?: (
      container: HTMLElement,
      copyEl: HTMLElement | null,
      reducedMotion: boolean
    ) => unknown
    __field?: unknown
  }
}

export function MentorshapeLanding({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLElement>(null)
  const endCopyRef = useRef<HTMLDivElement>(null)
  const logoAnimRef = useRef<SVGSVGElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const stageRefs = useRef<Array<HTMLButtonElement | null>>([])
  const promptRef = useRef<HTMLHeadingElement>(null)
  const goalPicRef = useRef<HTMLImageElement>(null)
  const storyArticleRef = useRef<HTMLElement>(null)

  const [selectedGoal, setSelectedGoal] = useState(0)
  const [selectedStage, setSelectedStage] = useState(0)
  const [demoStep, setDemoStep] = useState<DemoStep>(null)
  const [draftText, setDraftText] = useState(GOAL_EXAMPLES[0].inviteDraft)
  const [draftError, setDraftError] = useState(false)

  const activeGoal = GOAL_EXAMPLES[selectedGoal]
  const activeScene = STORY_SCENES[selectedStage]

  // Hero curtain, scroll heading reveal, and footer logo stroke animation
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return

    const words = root.querySelectorAll('.curtain .wi')
    if (words.length) {
      animate(
        words,
        { y: ['110%', '0%'] },
        { type: 'spring', stiffness: 220, damping: 24, delay: stagger(0.045) }
      )
    }

    const heroSupporting = root.querySelectorAll('.hero .copy > :not(h1)')
    if (heroSupporting.length) {
      animate(
        heroSupporting,
        { opacity: [0, 1], y: [12, 0] },
        { duration: 0.4, ease: 'easeOut', delay: stagger(0.08, { startDelay: 0.35 }) }
      )
    }

    const stops: Array<() => void> = []
    root.querySelectorAll('h2.lines').forEach((heading) => {
      const stop = inView(
        heading,
        () => {
          animate(
            heading.querySelectorAll('.ln'),
            { opacity: [0, 1], y: [32, 0] },
            { type: 'spring', stiffness: 170, damping: 24, delay: stagger(0.12) }
          )
        },
        { amount: 0.5, margin: '9999px 0px 0px 0px' }
      )
      stops.push(stop)
    })

    // Footer logo draw-in animation
    let logoObserver: IntersectionObserver | null = null
    const mark = logoAnimRef.current
    if (mark && 'IntersectionObserver' in window) {
      const arches = mark.querySelectorAll<SVGPathElement>('.arch')
      const dot = mark.querySelector<SVGCircleElement>('.dot')
      const word = mark.querySelector<SVGPathElement>('.word')

      arches.forEach((a) => {
        a.setAttribute('stroke-dasharray', '1')
        a.setAttribute('stroke-dashoffset', '1')
      })
      if (dot) dot.style.transform = 'scale(0)'
      if (word) word.setAttribute('opacity', '0')

      logoObserver = new IntersectionObserver(
        (entries, obs) => {
          if (!entries[0]?.isIntersecting) return
          obs.disconnect()
          if (arches[0]) {
            animate(arches[0], { strokeDashoffset: [1, 0] }, { duration: 0.7, ease: 'easeInOut' })
          }
          if (arches[1]) {
            animate(
              arches[1],
              { strokeDashoffset: [1, 0] },
              { duration: 0.7, delay: 0.25, ease: 'easeInOut' }
            )
          }
          if (dot) {
            animate(
              dot,
              { scale: [0, 1] },
              { type: 'spring', stiffness: 220, damping: 18, delay: 0.85 }
            )
          }
          if (word) {
            animate(
              word,
              { opacity: [0, 1], x: [-8, 0] },
              { duration: 0.5, delay: 1, ease: 'easeOut' }
            )
          }
        },
        { threshold: 0.6 }
      )
      logoObserver.observe(mark)
    }

    return () => {
      stops.forEach((s) => s())
      logoObserver?.disconnect()
    }
  }, [])

  // Lazy-load Three.js interactive arch-grid footer when nearing viewport
  useEffect(() => {
    const endEl = endRef.current
    if (!endEl || typeof window === 'undefined' || !('IntersectionObserver' in window)) return

    let cancelled = false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    const mountField = () => {
      if (cancelled || !endRef.current) return
      if (endRef.current.querySelector('canvas.field')) return
      if (typeof window.mentorField === 'function') {
        try {
          window.__field = window.mentorField(
            endRef.current,
            endCopyRef.current,
            reduce.matches
          )
        } catch {
          // Non-critical visual enhancement
        }
      }
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (!entries[0]?.isIntersecting) return
        obs.disconnect()

        if (typeof window.mentorField === 'function') {
          mountField()
          return
        }

        const existing = document.querySelector<HTMLScriptElement>(
          'script[data-ms-mentor-field="true"]'
        )
        if (existing) {
          existing.addEventListener('load', mountField, { once: true })
          return
        }

        const script = document.createElement('script')
        script.src = '/landing/mentor-field.js'
        script.async = true
        script.dataset.msMentorField = 'true'
        script.onload = mountField
        document.body.appendChild(script)
      },
      { rootMargin: '600px' }
    )

    observer.observe(endEl)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [])

  // Sync dialog open/close state
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (demoStep && !dialog.open) {
      dialog.showModal()
    } else if (!demoStep && dialog.open) {
      dialog.close()
    }
  }, [demoStep])

  const animateSwap = (el: HTMLElement | null) => {
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    animate(el, { opacity: [0, 1], y: [12, 0] }, { duration: 0.28, ease: 'easeOut' })
  }

  const handleSelectGoal = (idx: number) => {
    setSelectedGoal(idx)
    setDraftText(GOAL_EXAMPLES[idx].inviteDraft)
    requestAnimationFrame(() => {
      animateSwap(promptRef.current)
      if (goalPicRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animate(goalPicRef.current, { opacity: [0, 1] }, { duration: 0.28, ease: 'easeOut' })
      }
    })
  }

  const handleSelectStage = (idx: number) => {
    setSelectedStage(idx)
    requestAnimationFrame(() => animateSwap(storyArticleRef.current))
  }

  const openOfferDraft = () => {
    setDraftText(GOAL_EXAMPLES[selectedGoal].inviteDraft)
    setDraftError(false)
    setDemoStep({ kind: 'offer-draft' })
  }

  return (
    <div className="ms-v6" ref={rootRef}>
      <a href="#goals" className="sr">
        Skip to goals
      </a>

      <header>
        <a href="#top" aria-label="mentorshape home">
          <img className="logo" src="/landing/v6-01-7196cc016b.svg" alt="mentorshape" />
        </a>
        <nav aria-label="Main navigation">
          <a href="#goals">Explore goals</a>
          <a href="#mentors">For mentors</a>
          <a href="#universities">Universities</a>
          <a href="#questions">FAQ</a>
        </nav>
        <div className="header-actions">
          {isAuthenticated ? (
            <Link href="/dashboard" className="btn">
              Dashboard ↗
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="signin-link">
                Sign in
              </Link>
              <Link href="/sign-up" className="btn">
                Get started ↗
              </Link>
            </>
          )}
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="copy">
            <small>
              <i className="spark" />
              One-to-one mentorship
            </small>
            <h1 className="curtain">
              <span className="w">
                <span className="wi">Find</span>
              </span>{' '}
              <span className="w">
                <span className="wi">a</span>
              </span>{' '}
              <span className="w">
                <span className="wi">mentor</span>
              </span>{' '}
              <span className="w">
                <span className="wi">who’s</span>
              </span>{' '}
              <span className="w">
                <span className="wi">been</span>
              </span>{' '}
              <span className="w">
                <span className="wi">there.</span>
              </span>
            </h1>
            <p>
              Bring a goal to someone who’s been there. Work through the hard part together, then
              pass on what you learn.
            </p>
            <div className="row">
              <Link href={isAuthenticated ? '/dashboard' : '/sign-up'} className="hot btn">
                {isAuthenticated ? 'Go to dashboard ↗' : 'Get started free ↗'}
              </Link>
              <a className="text" href="#goals">
                Try the demo ↓
              </a>
            </div>
          </div>
          <div className="photo">
            <img src="/landing/v6-02-e00f61ba5d.jpg" alt="Portfolio review" fetchPriority="high" />
            <div className="caption">“Which project should I show first?”</div>
          </div>
        </section>

        <div className="strip" aria-hidden="true">
          <div className="lime">01 &nbsp; Bring a goal</div>
          <div className="night" style={{ color: '#9dc4ff' }}>
            <svg viewBox="0 0 48 48">
              <path d="M6 44V30a11 11 0 0 1 22 0v14h-8V30a3 3 0 0 0-6 0v14zM20 44V17a11 11 0 0 1 22 0v27h-8V17a3 3 0 0 0-6 0v27z" />
              <circle cx="12" cy="9.5" r="4.5" fill="#ff5122" />
            </svg>
          </div>
          <div className="sky">02 &nbsp; Work together</div>
          <div className="mist" style={{ color: '#1a1550' }}>
            <svg viewBox="0 0 48 48">
              <path d="M6 44V30a11 11 0 0 1 22 0v14h-8V30a3 3 0 0 0-6 0v14zM20 44V17a11 11 0 0 1 22 0v27h-8V17a3 3 0 0 0-6 0v27z" />
              <circle cx="12" cy="9.5" r="4.5" fill="#ff5122" />
            </svg>
          </div>
          <div className="lime">03 &nbsp; Pass it on</div>
        </div>

        <section id="goals" className="block">
          <div className="title">
            <small>Try the demo / 01</small>
            <h2 className="lines">
              <span className="ln">What are you working on?</span>
            </h2>
            <p>Pick a goal to try a sample conversation. No sign-up needed.</p>
          </div>

          <div className="picker" role="tablist" aria-label="Choose a goal">
            {GOAL_EXAMPLES.map((g, idx) => (
              <button
                key={g.id}
                ref={(el) => {
                  tabRefs.current[idx] = el
                }}
                type="button"
                role="tab"
                id={g.id}
                aria-selected={selectedGoal === idx}
                aria-controls="goalpanel"
                tabIndex={selectedGoal === idx ? 0 : -1}
                onClick={() => handleSelectGoal(idx)}
                onKeyDown={(e) => {
                  const delta =
                    e.key === 'ArrowRight' || e.key === 'ArrowDown'
                      ? 1
                      : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
                        ? -1
                        : null
                  const next =
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? GOAL_EXAMPLES.length - 1
                        : delta !== null
                          ? (idx + delta + GOAL_EXAMPLES.length) % GOAL_EXAMPLES.length
                          : null
                  if (next === null) return
                  e.preventDefault()
                  handleSelectGoal(next)
                  tabRefs.current[next]?.focus()
                }}
              >
                <span>{g.tabNum}</span>
                {g.tabLabel}
              </button>
            ))}
          </div>

          <div
            className="goalpanel"
            id="goalpanel"
            role="tabpanel"
            aria-labelledby={activeGoal.id}
          >
            <figure className="goalphoto">
              <img ref={goalPicRef} src={activeGoal.photo} alt={activeGoal.alt} loading="lazy" />
            </figure>
            <div className="sample" aria-live="polite">
              <div className="ask">
                <small>{activeGoal.person} · example</small>
                <h3 ref={promptRef}>“{activeGoal.question}”</h3>
              </div>
              <dl className="bring">
                <dt>What to bring</dt>
                <dd>{activeGoal.bring}</dd>
              </dl>
              <button type="button" onClick={() => setDemoStep({ kind: 'question' })}>
                Try this session →
              </button>
            </div>
          </div>

          <div className="journey">
            <div className="mist">
              <img loading="lazy" alt="An online session" src="/landing/v6-03-5b40f8689c.jpg" />
              <small>01 / Before</small>
              <h3>Ask one question.</h3>
              <p>
                Bring a draft, a decision or a rough idea. Tell your mentor where you feel stuck.
              </p>
            </div>
            <div className="sky">
              <img loading="lazy" alt="A shared laugh" src="/landing/v6-04-33bc00601f.jpg" />
              <small>02 / Together</small>
              <h3>Hear their take.</h3>
              <p>Compare approaches and agree on a small step you can finish this week.</p>
            </div>
            <div className="lime">
              <img loading="lazy" alt="Choosing colours" src="/landing/v6-05-06d83781f8.jpg" />
              <small>03 / Afterwards</small>
              <h3>Come back to it.</h3>
              <p>Show what changed. When you feel ready, help someone else take that step.</p>
            </div>
          </div>
        </section>

        <section id="story">
          <div className="title">
            <small>
              <i className="spark" />
              Illustrated mentoring story
            </small>
            <h2 className="lines">
              <span className="ln">The page that got</span>
              <span className="ln">a second look.</span>
            </h2>
            <p>Follow one portfolio review, from eight drawings to one design decision.</p>
          </div>
          <div className="stages">
            {STORY_SCENES.map((scene, idx) => (
              <button
                key={scene.tab}
                ref={(el) => {
                  stageRefs.current[idx] = el
                }}
                type="button"
                aria-controls="scene"
                aria-pressed={selectedStage === idx}
                onClick={() => handleSelectStage(idx)}
              >
                {scene.tab}
              </button>
            ))}
          </div>
          <div id="scene" aria-live="polite">
            {STORY_SCENES.map((scene, idx) => (
              <article
                key={scene.tab}
                ref={idx === selectedStage ? storyArticleRef : undefined}
                hidden={selectedStage !== idx}
              >
                <img src={scene.photo} loading="lazy" alt={scene.alt} />
                <div>
                  <small>{scene.role}</small>
                  <h3>{scene.quote}</h3>
                  <button
                    type="button"
                    className="next"
                    onClick={() => {
                      if (idx === STORY_SCENES.length - 1) {
                        handleSelectGoal(0)
                        setDemoStep({ kind: 'question' })
                      } else {
                        handleSelectStage(idx + 1)
                        stageRefs.current[idx + 1]?.focus({ preventScroll: true })
                      }
                    }}
                  >
                    {scene.cta}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="mentors" className="panel mentor">
          <div className="copy">
            <small>For mentors / 02</small>
            <h2 className="lines">
              <span className="ln">Make it easy to ask you.</span>
            </h2>
            <p>
              Share a OneLink page that says what you can help with, what to bring and how much time
              you have.
            </p>
            <div className="row">
              <Link href="/sign-up?role=mentor" className="btn">
                Create your OneLink ↗
              </Link>
              <button
                type="button"
                className="text"
                style={{ background: 'transparent', color: '#1a1550', padding: '8px 4px' }}
                onClick={openOfferDraft}
              >
                Try writing an invitation
              </button>
            </div>
          </div>
          <div className="invite">
            <img src="/landing/v6-10-bd324e1277.svg" alt="" />
            <div>
              <small>Sample OneLink · Sara / Designer</small>
              <h3>Your first portfolio review</h3>
              <p>
                Bring two projects and the job description. We’ll pick an opening piece together.
              </p>
              <small>30 minutes · One to one</small>
            </div>
          </div>
        </section>

        <section className="campus block" id="universities">
          <div className="title">
            <small>For universities / 03</small>
            <h2 className="lines">
              <span className="ln">Bring alumni back into the room.</span>
            </h2>
            <p>
              Start with one cohort. Invite alumni to offer a conversation in their field and let
              students bring a goal that matters to them.
            </p>
            <div className="row">
              <button type="button" onClick={() => setDemoStep({ kind: 'campus' })}>
                See a sample programme ↗
              </button>
              <Link href="/for-schools" className="text">
                For universities &amp; schools
              </Link>
            </div>
          </div>
          <img
            className="campuspic"
            loading="lazy"
            src="/landing/v6-11-39ed6b1d83.jpg"
            alt="Campus workshop"
          />
        </section>

        <section className="block" id="questions" style={{ paddingTop: 0 }}>
          <div className="title">
            <small>Questions / 04</small>
            <h2 className="lines">
              <span className="ln">Before you start</span>
            </h2>
          </div>
          <details>
            <summary>Will the demo book a real session?</summary>
            <p>
              No. The sample conversations on this page are examples. Nothing you type in the demo
              is sent to a mentor until you create an account.
            </p>
          </details>
          <details>
            <summary>Can I learn and mentor at the same time?</summary>
            <p>
              Yes. You might want advice on applying for a role while helping another student choose
              their first portfolio piece.
            </p>
          </details>
          <details>
            <summary>What if I don’t know what to ask?</summary>
            <p>
              Start with a decision. “I have two ways to open my film. Which makes you curious about
              what happens next?” mentorshape AI also helps turn a rough idea into a clear goal.
            </p>
          </details>
        </section>

        <section className="end" ref={endRef} aria-labelledby="endtitle">
          <div className="endcopy" ref={endCopyRef}>
            <small>Ready when you are</small>
            <h2 id="endtitle" className="lines">
              <span className="ln">Start with one question.</span>
            </h2>
            <p>
              Claim your OneLink, set your first goal, and meet someone who has already walked the
              path.
            </p>
            <div className="row">
              <Link className="btn hot" href={isAuthenticated ? '/dashboard' : '/sign-up'}>
                {isAuthenticated ? 'Open dashboard ↗' : 'Create your account ↗'}
              </Link>
              <Link className="text" href="/sign-up?role=mentor">
                Offer a little time
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="foottop">
          <div className="footbrand">
            <svg
              ref={logoAnimRef}
              id="logoanim"
              className="footmark"
              viewBox="0 0 312 56"
              fill="none"
              role="img"
              aria-label="mentorshape"
            >
              <path
                className="arch"
                d="M10 48V30a7 7 0 0 1 14 0v18"
                stroke="#9dc4ff"
                strokeWidth="8"
                pathLength={1}
              />
              <path
                className="arch"
                d="M24 48V17a7 7 0 0 1 14 0v31"
                stroke="#e2f79e"
                strokeWidth="8"
                pathLength={1}
              />
              <circle className="dot" cx="12" cy="9.5" r="4.5" fill="#ff5122" />
              <g transform="translate(60 48)">
                <path
                  className="word"
                  fill="#fff"
                  d="M2.68 0.0V-20.4H7.6V-16.64Q8.6 -18.36 10.2 -19.48Q12.16 -20.8 14.76 -20.8Q17.88 -20.8 19.68 -19.04Q20.64 -18.08 21.08 -16.84Q22.04 -18.4 23.64 -19.48Q25.68 -20.8 28.36 -20.8Q31.56 -20.8 33.38 -18.98Q35.2 -17.16 35.2 -14.16V0.0H30.12V-13.16Q30.12 -14.96 29.24 -15.82Q28.36 -16.68 26.72 -16.68Q25.24 -16.68 24.04 -16.0Q22.84 -15.32 22.16 -14.08Q21.48 -12.84 21.48 -11.2V0.0H16.4V-13.16Q16.4 -14.96 15.5 -15.82Q14.6 -16.68 12.96 -16.68Q11.52 -16.68 10.32 -16.0Q9.12 -15.32 8.42 -14.08Q7.72 -12.84 7.72 -11.2V0.0Z M48.48 0.4Q45.24 0.4 42.82 -0.96Q40.4 -2.32 39.06 -4.72Q37.72 -7.12 37.72 -10.24Q37.72 -13.36 39.06 -15.74Q40.4 -18.12 42.8 -19.46Q45.2 -20.8 48.4 -20.8Q51.44 -20.8 53.68 -19.54Q55.92 -18.28 57.16 -16.0Q58.4 -13.72 58.4 -10.68Q58.4 -10.12 58.36 -9.64Q58.32 -9.16 58.24 -8.68H42.84Q43.12 -6.48 44.28 -5.16Q45.76 -3.4 48.52 -3.4Q50.12 -3.4 51.32 -4.0Q52.52 -4.6 53.08 -5.84H57.84Q56.84 -2.96 54.46 -1.28Q52.08 0.4 48.48 0.4ZM42.92 -12.2H53.28Q53.08 -14.36 52.0 -15.56Q50.68 -17.0 48.32 -17.0Q45.76 -17.0 44.28 -15.24Q43.28 -14.08 42.92 -12.2Z M61.16 0.0V-20.4H66.08V-16.64Q67.08 -18.36 68.72 -19.48Q70.72 -20.8 73.52 -20.8Q76.84 -20.8 78.7 -18.92Q80.56 -17.04 80.56 -13.92V0.0H75.48V-12.88Q75.48 -14.76 74.52 -15.72Q73.56 -16.68 71.72 -16.68Q70.12 -16.68 68.86 -15.96Q67.6 -15.24 66.9 -13.96Q66.2 -12.68 66.2 -11.0V0.0Z M93.8 0.4Q90.04 0.4 88.26 -1.38Q86.48 -3.16 86.48 -6.72V-16.44H82.56V-20.4H86.48V-25.04L91.56 -26.92V-20.4H97.12V-16.44H91.56V-6.6Q91.56 -5.12 92.36 -4.4Q93.16 -3.68 94.88 -3.68Q95.56 -3.68 96.1 -3.78Q96.64 -3.88 97.12 -4.04V-0.12Q96.64 0.12 95.76 0.26Q94.88 0.4 93.8 0.4Z M109.16 0.4Q105.92 0.4 103.46 -0.96Q101.0 -2.32 99.64 -4.74Q98.28 -7.16 98.28 -10.28Q98.28 -13.4 99.64 -15.76Q101.0 -18.12 103.46 -19.46Q105.92 -20.8 109.16 -20.8Q112.44 -20.8 114.88 -19.46Q117.32 -18.12 118.68 -15.76Q120.04 -13.4 120.04 -10.28Q120.04 -7.16 118.66 -4.74Q117.28 -2.32 114.84 -0.96Q112.4 0.4 109.16 0.4ZM109.16 -3.64Q110.76 -3.64 112.04 -4.46Q113.32 -5.28 114.04 -6.78Q114.76 -8.28 114.76 -10.32Q114.76 -13.32 113.18 -15.04Q111.6 -16.76 109.16 -16.76Q106.72 -16.76 105.12 -15.04Q103.52 -13.32 103.52 -10.32Q103.52 -8.28 104.26 -6.78Q105.0 -5.28 106.26 -4.46Q107.52 -3.64 109.16 -3.64Z M122.76 0.0V-20.4H127.68V-16.64Q128.4 -18.4 129.72 -19.44Q131.44 -20.8 133.84 -20.8Q134.68 -20.8 135.04 -20.64V-15.88Q134.84 -15.96 134.48 -15.98Q134.12 -16.0 133.6 -16.0Q130.68 -16.0 129.24 -14.72Q127.8 -13.44 127.8 -10.64V0.0Z M145.16 0.4Q140.92 0.4 138.4 -1.38Q135.88 -3.16 135.64 -6.32H140.24Q140.44 -4.76 141.72 -3.96Q143.0 -3.16 145.16 -3.16Q147.12 -3.16 148.1 -3.78Q149.08 -4.4 149.08 -5.56Q149.08 -6.4 148.52 -6.94Q147.96 -7.48 146.4 -7.84L143.12 -8.6Q139.76 -9.32 138.14 -10.86Q136.52 -12.4 136.52 -14.72Q136.52 -17.56 138.7 -19.18Q140.88 -20.8 144.72 -20.8Q148.52 -20.8 150.82 -19.18Q153.12 -17.56 153.36 -14.72H148.76Q148.56 -15.96 147.5 -16.6Q146.44 -17.24 144.6 -17.24Q142.88 -17.24 142.0 -16.7Q141.12 -16.16 141.12 -15.12Q141.12 -14.32 141.8 -13.78Q142.48 -13.24 144.08 -12.84L147.6 -12.04Q150.6 -11.36 152.14 -9.68Q153.68 -8.0 153.68 -5.72Q153.68 -2.8 151.44 -1.2Q149.2 0.4 145.16 0.4Z M156.12 0.0V-28.8H161.16V-16.84Q162.12 -18.44 163.68 -19.48Q165.68 -20.8 168.48 -20.8Q171.8 -20.8 173.66 -18.92Q175.52 -17.04 175.52 -13.92V0.0H170.44V-12.88Q170.44 -14.76 169.48 -15.72Q168.52 -16.68 166.68 -16.68Q165.08 -16.68 163.82 -15.96Q162.56 -15.24 161.86 -13.96Q161.16 -12.68 161.16 -11.0V0.0Z M192.32 0.0Q192.12 -0.8 192.04 -1.76Q191.96 -2.4 191.92 -3.2Q191.12 -1.64 189.72 -0.76Q187.88 0.4 185.24 0.4Q182.16 0.4 180.34 -1.14Q178.52 -2.68 178.52 -5.28Q178.52 -8.08 180.56 -9.72Q182.6 -11.36 186.32 -11.92L191.76 -12.76V-13.76Q191.76 -15.36 190.86 -16.18Q189.96 -17.0 188.12 -17.0Q186.32 -17.0 185.26 -16.34Q184.2 -15.68 183.96 -14.44H179.12Q179.44 -17.28 181.84 -19.04Q184.24 -20.8 188.28 -20.8Q192.48 -20.8 194.64 -18.9Q196.8 -17.0 196.8 -13.32V-4.08Q196.8 -3.12 196.94 -2.12Q197.08 -1.12 197.36 0.0ZM191.76 -9.56 187.16 -8.84Q185.36 -8.56 184.46 -7.84Q183.56 -7.12 183.56 -5.84Q183.56 -4.68 184.4 -4.06Q185.24 -3.44 186.72 -3.44Q188.88 -3.44 190.32 -4.52Q191.76 -5.6 191.76 -7.16Z M212.56 0.4Q209.64 0.4 207.84 -1.0Q206.56 -1.92 205.96 -3.4V8.2H200.92V-20.4H205.84V-17.04Q206.52 -18.52 208.0 -19.48Q210.0 -20.8 212.88 -20.8Q215.6 -20.8 217.62 -19.5Q219.64 -18.2 220.76 -15.84Q221.88 -13.48 221.88 -10.28Q221.88 -7.04 220.72 -4.64Q219.56 -2.24 217.48 -0.92Q215.4 0.4 212.56 0.4ZM211.28 -3.76Q213.72 -3.76 215.16 -5.46Q216.6 -7.16 216.6 -10.24Q216.6 -13.32 215.14 -15.0Q213.68 -16.68 211.24 -16.68Q208.84 -16.68 207.36 -14.98Q205.88 -13.28 205.88 -10.2Q205.88 -7.12 207.36 -5.44Q208.84 -3.76 211.28 -3.76Z M233.92 0.4Q230.68 0.4 228.26 -0.96Q225.84 -2.32 224.5 -4.72Q223.16 -7.12 223.16 -10.24Q223.16 -13.36 224.5 -15.74Q225.84 -18.12 228.24 -19.46Q230.64 -20.8 233.84 -20.8Q236.88 -20.8 239.12 -19.54Q241.36 -18.28 242.6 -16.0Q243.84 -13.72 243.84 -10.68Q243.84 -10.12 243.8 -9.64Q243.76 -9.16 243.68 -8.68H228.28Q228.56 -6.48 229.72 -5.16Q231.2 -3.4 233.96 -3.4Q235.56 -3.4 236.76 -4.0Q237.96 -4.6 238.52 -5.84H243.28Q242.28 -2.96 239.9 -1.28Q237.52 0.4 233.92 0.4ZM228.36 -12.2H238.72Q238.52 -14.36 237.44 -15.56Q236.12 -17.0 233.76 -17.0Q231.2 -17.0 229.72 -15.24Q228.72 -14.08 228.36 -12.2Z"
                />
              </g>
            </svg>
            <p>
              One-to-one mentorship. Bring a goal, work through the hard part together, then pass it
              on.
            </p>
          </div>
          <nav aria-label="On this page">
            <small>On this page</small>
            <a href="#goals">Try the demo</a>
            <a href="#story">Mentoring story</a>
            <a href="#mentors">For mentors</a>
            <a href="#universities">Universities</a>
            <a href="#questions">FAQ</a>
          </nav>
          <nav aria-label="Account and legal">
            <small>Get started</small>
            <Link href="/sign-up">Create account</Link>
            <Link href="/sign-in">Sign in</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
        <div className="footbottom">
          <span>mentorshape · Human mentorship</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>

      <dialog
        ref={dialogRef}
        id="modal"
        aria-labelledby="demo-heading"
        onClose={() => setDemoStep(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setDemoStep(null)
        }}
      >
        <div className="row">
          <small>Demo · Sample session</small>
          <button
            type="button"
            className="close"
            aria-label="Close demo"
            onClick={() => setDemoStep(null)}
          >
            ✕
          </button>
        </div>

        <div className="demo-body">
          {demoStep?.kind === 'question' && (
            <>
              <h3 id="demo-heading">Your question</h3>
              <p className="mist">{activeGoal.question}</p>
              <button type="button" onClick={() => setDemoStep({ kind: 'reply' })}>
                See a sample reply
              </button>
            </>
          )}

          {demoStep?.kind === 'reply' && (
            <>
              <h3 id="demo-heading">{activeGoal.person}</h3>
              <p className="mist">{activeGoal.reply}</p>
              <button type="button" onClick={() => setDemoStep({ kind: 'next-step' })}>
                Agree on a next step
              </button>
            </>
          )}

          {demoStep?.kind === 'next-step' && (
            <>
              <h3 id="demo-heading">Your next step</h3>
              <p className="mist">{activeGoal.nextStep}</p>
              <button type="button" onClick={() => setDemoStep({ kind: 'pass-it-on' })}>
                Mark complete in demo
              </button>
            </>
          )}

          {demoStep?.kind === 'pass-it-on' && (
            <>
              <h3 id="demo-heading">Pass it on</h3>
              <p className="mist">
                You’ve finished a step. Offer someone else a little help with the same challenge.
              </p>
              <div className="row">
                <button type="button" onClick={openOfferDraft}>
                  Draft an invitation
                </button>
                <Link href="/sign-up" className="btn hot">
                  Create your account ↗
                </Link>
              </div>
            </>
          )}

          {demoStep?.kind === 'offer-draft' && (
            <>
              <h3 id="demo-heading">Offer a little time</h3>
              <p className="mist">Describe one thing you can help with in 30 minutes.</p>
              <label>
                Your invitation
                <textarea
                  rows={4}
                  maxLength={400}
                  value={draftText}
                  placeholder={draftError ? 'Add one specific offer' : undefined}
                  onChange={(e) => {
                    setDraftText(e.target.value)
                    setDraftError(false)
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!draftText.trim()) {
                    setDraftError(true)
                    return
                  }
                  setDemoStep({ kind: 'offer-preview', text: draftText.trim() })
                }}
              >
                Preview invitation
              </button>
            </>
          )}

          {demoStep?.kind === 'offer-preview' && (
            <>
              <h3 id="demo-heading">Your sample OneLink</h3>
              <p className="mist">{`${demoStep.text}\n\n30 minutes · One to one`}</p>
              <div className="row">
                <Link href="/sign-up?role=mentor" className="btn hot">
                  Publish this for real ↗
                </Link>
                <button type="button" onClick={() => setDemoStep(null)}>
                  Finish demo
                </button>
              </div>
            </>
          )}

          {demoStep?.kind === 'campus' && (
            <>
              <h3 id="demo-heading">Portfolio week</h3>
              <p className="mist">
                {
                  'Monday · Alumni offer 30-minute reviews.\n\nWednesday · Students bring two projects and get feedback.\n\nFriday · Students show their revision and can invite a peer to try it.'
                }
              </p>
              <button
                type="button"
                onClick={() => {
                  handleSelectGoal(0)
                  setDemoStep({ kind: 'question' })
                }}
              >
                Try a portfolio review
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}
