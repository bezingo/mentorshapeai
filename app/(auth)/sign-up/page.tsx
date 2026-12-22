'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { signIn, signUp } from '@/lib/auth-client'
import { useI18n } from '@/lib/i18n'
import { OAuthButtons, type OAuthProviderId } from '@/components/auth/OAuthButtons'
import { CheckEmailView } from '@/components/auth/CheckEmailView'
import { RecoverAccessView } from '@/components/auth/RecoverAccessView'

type ViewState = 'form' | 'sent' | 'recover'

interface AuthCaps {
  google: boolean
  apple: boolean
  linkedin: boolean
  emailConfigured: boolean
}

function SignUpContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const initialHandle = (searchParams.get('handle') || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
  const initialRole = searchParams.get('role') || ''
  const initialEmail = searchParams.get('email') || ''
  const redirectParam = searchParams.get('redirect')
  const safeRedirect =
    redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : '/onboarding'

  const [view, setView] = useState<ViewState>('form')
  const [authMode, setAuthMode] = useState<'magic' | 'password'>('magic')
  const [caps, setCaps] = useState<AuthCaps>({
    google: true,
    apple: false,
    linkedin: false,
    emailConfigured: true,
  })

  // Handle claim state (Screen 01)
  const [handle, setHandle] = useState(initialHandle)
  const [handleStatus, setHandleStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle')
  const [handleMessage, setHandleMessage] = useState<string | null>(null)
  const [handleSuggestions, setHandleSuggestions] = useState<string[]>([])

  // Account fields
  const [email, setEmail] = useState(initialEmail)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Age gate (Flow 131, Screen 02)
  const [isOver18, setIsOver18] = useState(true)
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [guardianEmail, setGuardianEmail] = useState('')

  // Submission state
  const [error, setError] = useState<string | null>(null)
  const [infoNotice, setInfoNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<OAuthProviderId | null>(null)
  const [resentNotice, setResentNotice] = useState(false)

  // Fetch enabled OAuth / email capabilities
  useEffect(() => {
    fetch('/api/auth/capabilities')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setCaps(data)
      })
      .catch(() => {})
  }, [])

  // Debounced public OneLink handle availability check
  useEffect(() => {
    const clean = handle.trim().toLowerCase()
    if (!clean) {
      setHandleStatus('idle')
      setHandleMessage(null)
      setHandleSuggestions([])
      return
    }
    if (clean.length < 3) {
      setHandleStatus('invalid')
      setHandleMessage(isAr ? 'الرابط يجب أن يكون 3 أحرف على الأقل' : 'Use at least 3 characters')
      setHandleSuggestions([])
      return
    }

    setHandleStatus('checking')
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/public/handle/check?handle=${encodeURIComponent(clean)}`)
        const json = await res.json()
        if (json?.data?.available) {
          setHandleStatus('available')
          setHandleMessage(
            isAr ? 'متاح لك. يمكنك تغييره لاحقاً.' : "It's yours. You can change it later."
          )
          setHandleSuggestions([])
        } else {
          setHandleStatus('taken')
          setHandleMessage(json?.data?.error || (isAr ? 'هذا الرابط محجوز' : 'That handle is taken'))
          setHandleSuggestions(json?.data?.suggestions || [])
        }
      } catch {
        setHandleStatus('idle')
      }
    }, 320)

    return () => clearTimeout(timer)
  }, [handle, isAr])

  const persistPendingDraft = () => {
    if (typeof window === 'undefined') return
    try {
      const pending = {
        handle: handle.trim().toLowerCase() || undefined,
        role: initialRole || undefined,
        isOver18,
        dateOfBirth: !isOver18 ? dateOfBirth : undefined,
        guardianEmail: !isOver18 ? guardianEmail : undefined,
      }
      sessionStorage.setItem('ms:pending-signup', JSON.stringify(pending))
    } catch {
      // Ignore storage errors
    }
  }

  const buildOnboardingCallback = () => {
    const params = new URLSearchParams()
    if (handle.trim()) params.set('handle', handle.trim().toLowerCase())
    if (initialRole) params.set('role', initialRole)
    const qs = params.toString()
    if (safeRedirect !== '/onboarding') return safeRedirect
    return qs ? `/onboarding?${qs}` : '/onboarding'
  }

  const handleOAuth = async (provider: OAuthProviderId) => {
    setError(null)
    setInfoNotice(null)

    if (!caps[provider]) {
      const label = provider === 'google' ? 'Google' : provider === 'apple' ? 'Apple' : 'LinkedIn'
      setInfoNotice(
        isAr
          ? `تسجيل الدخول عبر ${label} قيد الإعداد حالياً. استخدم البريد الإلكتروني أدناه للمتابعة فوراً.`
          : `${label} sign-in is not configured in this environment yet. Use email below to continue right away.`
      )
      return
    }

    persistPendingDraft()
    setOauthLoading(provider)
    try {
      await signIn.social({
        provider: provider as 'google',
        callbackURL: buildOnboardingCallback(),
      })
    } catch {
      setError(
        isAr
          ? 'تعذّر الاتصال بمزود الحساب. جرّب المتابعة عبر البريد الإلكتروني.'
          : 'Could not reach the sign-in provider. Try continuing with email below.'
      )
      setOauthLoading(null)
    }
  }

  const sendMagicSignInLink = async (isResend = false) => {
    if (!email.trim()) {
      setError(isAr ? 'أدخل بريدك الإلكتروني أولاً' : 'Enter your email address first')
      return
    }
    if (!isOver18 && (!dateOfBirth || !guardianEmail.trim())) {
      setError(
        isAr
          ? 'لمن هم دون 18 عاماً، نحتاج تاريخ الميلاد وبريد ولي الأمر.'
          : 'For under-18 accounts, please add your date of birth and a guardian email.'
      )
      return
    }

    setError(null)
    setInfoNotice(null)
    setIsLoading(true)
    persistPendingDraft()

    try {
      const result = await signIn.magicLink({
        email: email.trim(),
        name: name.trim() || email.trim().split('@')[0],
        callbackURL: buildOnboardingCallback(),
      })

      if (result.error) {
        setError(
          result.error.message ||
            (isAr ? 'تعذّر إرسال رابط الدخول. جرّب كلمة المرور.' : 'Could not send sign-in link. You can use a password instead.')
        )
      } else {
        setView('sent')
        if (isResend) {
          setResentNotice(true)
          setTimeout(() => setResentNotice(false), 4000)
        }
      }
    } catch {
      setError(
        isAr
          ? 'حدث خطأ أثناء إرسال الرابط. جرّب المتابعة بكلمة المرور.'
          : 'Something went wrong sending the link. Try creating with a password below.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoNotice(null)

    if (!isOver18 && (!dateOfBirth || !guardianEmail.trim())) {
      setError(
        isAr
          ? 'لمن هم دون 18 عاماً، نحتاج تاريخ الميلاد وبريد ولي الأمر.'
          : 'For under-18 accounts, please add your date of birth and a guardian email.'
      )
      return
    }
    if (password.length < 8) {
      setError(isAr ? 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' : 'Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      setError(isAr ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match')
      return
    }

    setIsLoading(true)
    persistPendingDraft()

    try {
      const result = await signUp.email({
        email: email.trim(),
        password,
        name: name.trim() || email.trim().split('@')[0],
      })

      if (result.error) {
        setError(result.error.message || (isAr ? 'تعذّر إنشاء الحساب' : 'Could not create account'))
      } else {
        router.push(buildOnboardingCallback())
        router.refresh()
      }
    } catch {
      setError(isAr ? 'حدث خطأ غير متوقع. حاول مرة أخرى.' : 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (view === 'sent') {
    return (
      <CheckEmailView
        email={email}
        emailConfigured={caps.emailConfigured}
        onBack={() => setView('form')}
        onRecover={() => setView('recover')}
        onResend={() => sendMagicSignInLink(true)}
        onSwitchToPassword={() => {
          setAuthMode('password')
          setView('form')
        }}
        isResending={isLoading}
        resentNotice={resentNotice}
      />
    )
  }

  if (view === 'recover') {
    return (
      <RecoverAccessView
        email={email}
        onBack={() => setView('sent')}
        onResendLink={() => sendMagicSignInLink(true)}
        onUseDifferentEmail={() => {
          setEmail('')
          setView('form')
        }}
        onUseEmailCode={() => {
          setAuthMode('magic')
          setView('form')
        }}
        isResending={isLoading}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Heading */}
      <div className="flex flex-col gap-2">
        <h1 className="text-[36px] sm:text-[40px] leading-[40px] sm:leading-[42px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {isAr ? 'أنشئ حسابك' : 'Create your account'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr ? 'لديك حساب بالفعل؟ ' : 'Already have one? '}
          <Link
            href={
              safeRedirect !== '/onboarding'
                ? `/sign-in?redirect=${encodeURIComponent(safeRedirect)}`
                : '/sign-in'
            }
            className="font-semibold text-[#1a1550] underline underline-offset-4 hover:text-[#b3320b]"
          >
            {isAr ? 'سجّل الدخول' : 'Sign in'}
          </Link>
        </p>
      </div>

      {/* Your OneLink handle claim (Screen 01) */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="onelink-handle" className="text-[13px] font-semibold text-[#1a1550]">
          {isAr ? 'رابط OneLink الخاص بك' : 'Your OneLink'}
        </label>
        <div
          dir="ltr"
          className="flex items-center rounded-[12px] bg-white px-3.5 min-h-[48px] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] focus-within:shadow-[inset_0_0_0_2px_#1a1550] transition-shadow"
        >
          <span className="font-mono text-[13px] text-[#7f7ca8] select-none shrink-0">
            mentorshape.life/m/
          </span>
          <input
            id="onelink-handle"
            type="text"
            value={handle}
            onChange={(e) =>
              setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30))
            }
            placeholder="yourname"
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[15px] font-medium text-[#1a1550] placeholder:text-[#7f7ca8] py-2.5"
          />
          {handleStatus === 'checking' && (
            <Loader2 className="size-4 animate-spin text-[#7f7ca8] shrink-0" />
          )}
          {handleStatus === 'available' && (
            <CheckCircle2 className="size-4 text-[#166534] shrink-0" aria-label="Available" />
          )}
          {(handleStatus === 'taken' || handleStatus === 'invalid') && (
            <XCircle className="size-4 text-[#b91c1c] shrink-0" aria-label="Unavailable" />
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[16px]">
          <span
            className={
              handleStatus === 'taken' || handleStatus === 'invalid'
                ? 'text-[#b91c1c]'
                : handleStatus === 'available'
                  ? 'text-[#166534]'
                  : 'text-[#524d7a]'
            }
          >
            {handleMessage ||
              (isAr ? 'إنه لك. يمكنك تغييره لاحقاً.' : "It's yours. You can change it later.")}
          </span>
          {handleSuggestions.length > 0 && (
            <span className="flex items-center gap-1.5">
              {handleSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setHandle(s)}
                  className="rounded-full bg-[#e2f79e] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1a1550] hover:opacity-85"
                >
                  {s}
                </button>
              ))}
            </span>
          )}
        </div>
      </div>

      {/* OAuth Buttons (Screen 01 & 02) */}
      <OAuthButtons
        loadingProvider={oauthLoading}
        disabled={isLoading}
        onSelect={handleOAuth}
      />

      {/* OR Divider */}
      <div className="flex items-center gap-3 text-[#7f7ca8] font-mono text-[12px] font-medium">
        <span className="flex-1 h-px bg-[#1a1550]/14" />
        <span>{isAr ? 'أو' : 'OR'}</span>
        <span className="flex-1 h-px bg-[#1a1550]/14" />
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[12px] bg-[#fee2e2] px-3.5 py-3 text-[13px] leading-[18px] text-[#991b1b]"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {infoNotice && (
        <div className="rounded-[12px] bg-[#ffdce3] px-3.5 py-3 text-[13px] leading-[18px] text-[#1a1550]">
          {infoNotice}
        </div>
      )}

      {/* Email Form (Magic Link default, Password option) */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (authMode === 'magic') {
            sendMagicSignInLink(false)
          } else {
            handlePasswordSignUp(e)
          }
        }}
        className="flex flex-col gap-3.5"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="signup-email" className="text-[13px] font-semibold text-[#1a1550]">
            {isAr ? 'البريد الإلكتروني' : 'Email'}
          </label>
          <input
            id="signup-email"
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={isLoading}
            className="w-full rounded-[12px] bg-white px-3.5 min-h-[48px] text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none transition-shadow"
          />
        </div>

        {authMode === 'password' && (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-name" className="text-[13px] font-semibold text-[#1a1550]">
                {isAr ? 'الاسم الكامل' : 'Full name'}
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isAr ? 'مثال: سارة حداد' : 'Sara Haddad'}
                disabled={isLoading}
                className="w-full rounded-[12px] bg-white px-3.5 min-h-[48px] text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none transition-shadow"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-password" className="text-[13px] font-semibold text-[#1a1550]">
                  {isAr ? 'كلمة المرور' : 'Password'}
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full rounded-[12px] bg-white px-3.5 min-h-[48px] text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none transition-shadow"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-confirm" className="text-[13px] font-semibold text-[#1a1550]">
                  {isAr ? 'تأكيد كلمة المرور' : 'Confirm password'}
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full rounded-[12px] bg-white px-3.5 min-h-[48px] text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none transition-shadow"
                />
              </div>
            </div>
          </>
        )}

        {/* Age Gate (Flow 131, Screen 02) */}
        <label className="flex items-start gap-2.5 text-[13px] leading-[19px] text-[#1a1550] cursor-pointer select-none pt-0.5">
          <input
            type="checkbox"
            checked={isOver18}
            onChange={(e) => setIsOver18(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-[#1a1550] rounded"
          />
          <span>
            {isAr ? (
              <>
                عمري 18 عاماً أو أكثر.{' '}
                <span className="text-[#524d7a]">
                  أقل من 18؟ يمكنك الانضمام عبر مدرستك أو جامعتك بموافقة ولي الأمر.
                </span>
              </>
            ) : (
              <>
                I&apos;m 18 or older.{' '}
                <span className="text-[#524d7a]">
                  Under 18? You can join through your school or university with a guardian&apos;s
                  consent.
                </span>
              </>
            )}
          </span>
        </label>

        {!isOver18 && (
          <div className="rounded-[16px] bg-white p-4 shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.14)] flex flex-col gap-3">
            <p className="text-[13px] leading-[18px] text-[#524d7a]">
              {isAr
                ? 'لضمان سلامتك، نرسل طلب موافقة قصير لولي أمرك قبل بدء أي جلسة. تبقى الجلسات غير مسجّلة تلقائياً.'
                : 'To keep under-18 accounts safe, we send a short approval request to your guardian before sessions start. Recording stays off.'}
            </p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-dob" className="text-[12px] font-semibold text-[#1a1550]">
                {isAr ? 'تاريخ الميلاد' : 'Date of birth'}
              </label>
              <input
                id="signup-dob"
                type="date"
                required={!isOver18}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full rounded-[10px] bg-[#f3f3fa] px-3 min-h-[42px] text-[14px] text-[#1a1550] border border-[#1a1550]/15 outline-none focus:border-[#1a1550]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-guardian" className="text-[12px] font-semibold text-[#1a1550]">
                {isAr ? 'البريد الإلكتروني لولي الأمر' : 'Parent or guardian email'}
              </label>
              <input
                id="signup-guardian"
                type="email"
                dir="ltr"
                required={!isOver18}
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                placeholder="guardian@example.com"
                className="w-full rounded-[10px] bg-[#f3f3fa] px-3 min-h-[42px] text-[14px] text-[#1a1550] border border-[#1a1550]/15 outline-none focus:border-[#1a1550]"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || oauthLoading !== null}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1a1550] text-white min-h-[52px] px-6 text-[15px] font-semibold hover:bg-[#2a2470] transition-colors disabled:opacity-50 mt-1"
        >
          {isLoading && <Loader2 className="size-4 animate-spin" />}
          <span>
            {authMode === 'magic'
              ? isAr
                ? 'أرسل لي رابط تسجيل الدخول'
                : 'Email me a sign-in link'
              : isAr
                ? 'أنشئ حسابي'
                : 'Create account'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setError(null)
            setAuthMode(authMode === 'magic' ? 'password' : 'magic')
          }}
          className="text-center text-[13px] font-medium text-[#524d7a] hover:text-[#1a1550] underline underline-offset-4 py-1"
        >
          {authMode === 'magic'
            ? isAr
              ? 'أو أنشئ حساباً بكلمة مرور'
              : 'Use email and password instead'
            : isAr
              ? 'استخدم رابط دخول سريع بدون كلمة مرور'
              : 'Use a passwordless sign-in link instead'}
        </button>
      </form>

      {/* Guest-to-account note (Flow 13, Screen 01) */}
      <p className="text-[13px] leading-[18px] text-[#524d7a]">
        {isAr
          ? 'حجزت أو اشتريت كزائر سابقاً؟ استخدم نفس البريد الإلكتروني وستنتقل جلساتك معك.'
          : 'Booked or bought as a guest before? Use the same email and your sessions come with you.'}
      </p>

      {/* Legal + Recording policy (Screen 01) */}
      <p className="text-[12px] leading-[18px] text-[#7f7ca8]">
        {isAr ? (
          <>
            بالمتابعة فإنك توافق على{' '}
            <Link href="/terms" className="underline text-[#1a1550]">
              الشروط
            </Link>{' '}
            و
            <Link href="/privacy" className="underline text-[#1a1550]">
              سياسة الخصوصية
            </Link>{' '}
            وسياسة التسجيل والذكاء الاصطناعي. لا تُسجَّل المكالمات إلا بموافقة الطرفين.
          </>
        ) : (
          <>
            By continuing you agree to the{' '}
            <Link href="/terms" className="underline text-[#1a1550] hover:text-[#b3320b]">
              Terms
            </Link>
            ,{' '}
            <Link href="/privacy" className="underline text-[#1a1550] hover:text-[#b3320b]">
              Privacy policy
            </Link>{' '}
            and{' '}
            <Link href="/privacy#recording" className="underline text-[#1a1550] hover:text-[#b3320b]">
              Recording and AI policy
            </Link>
            . Calls are only recorded when both people agree.
          </>
        )}
      </p>
    </div>
  )
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-7 animate-spin text-[#1a1550]" />
        </div>
      }
    >
      <SignUpContent />
    </Suspense>
  )
}
