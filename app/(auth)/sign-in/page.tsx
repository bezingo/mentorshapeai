'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, Loader2 } from 'lucide-react'
import { signIn } from '@/lib/auth-client'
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

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const redirectParam = searchParams.get('redirect')
  const redirectTo =
    redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : '/dashboard'

  const [view, setView] = useState<ViewState>('form')
  const [authMode, setAuthMode] = useState<'magic' | 'password'>('magic')
  const [caps, setCaps] = useState<AuthCaps>({
    google: true,
    apple: false,
    linkedin: false,
    emailConfigured: true,
  })

  const [email, setEmail] = useState(searchParams.get('email') || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [infoNotice, setInfoNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<OAuthProviderId | null>(null)
  const [resentNotice, setResentNotice] = useState(false)

  useEffect(() => {
    fetch('/api/auth/capabilities')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setCaps(data)
      })
      .catch(() => {})
  }, [])

  const handleOAuth = async (provider: OAuthProviderId) => {
    setError(null)
    setInfoNotice(null)

    if (!caps[provider]) {
      const label = provider === 'google' ? 'Google' : provider === 'apple' ? 'Apple' : 'LinkedIn'
      setInfoNotice(
        isAr
          ? `تسجيل الدخول عبر ${label} قيد الإعداد حالياً. استخدم البريد الإلكتروني أدناه.`
          : `${label} sign-in is not configured in this environment yet. Use email below to continue.`
      )
      return
    }

    setOauthLoading(provider)
    try {
      await signIn.social({
        provider: provider as 'google',
        callbackURL: redirectTo,
      })
    } catch {
      setError(
        isAr
          ? 'تعذّر الاتصال بمزود الحساب. جرّب البريد الإلكتروني أدناه.'
          : 'Could not reach the sign-in provider. Try continuing with email.'
      )
      setOauthLoading(null)
    }
  }

  const sendMagicSignInLink = async (isResend = false) => {
    if (!email.trim()) {
      setError(isAr ? 'أدخل بريدك الإلكتروني أولاً' : 'Enter your email address first')
      return
    }
    setError(null)
    setInfoNotice(null)
    setIsLoading(true)

    try {
      const result = await signIn.magicLink({
        email: email.trim(),
        callbackURL: redirectTo,
      })

      if (result.error) {
        setError(
          result.error.message ||
            (isAr ? 'تعذّر إرسال رابط الدخول.' : 'Could not send sign-in link.')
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
          ? 'حدث خطأ أثناء إرسال الرابط. يمكنك الدخول بكلمة المرور.'
          : 'Something went wrong sending the link. Try signing in with a password.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoNotice(null)
    setIsLoading(true)

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
      })

      if (result.error) {
        setError(
          result.error.message ||
            (isAr ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : 'Invalid email or password')
        )
      } else {
        router.push(redirectTo)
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
        onBack={() => setView('form')}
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
          {isAr ? 'مرحباً بعودتك' : 'Sign in'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr ? 'جديد على mentorshape؟ ' : 'New to mentorshape? '}
          <Link
            href={
              redirectParam
                ? `/sign-up?redirect=${encodeURIComponent(redirectTo)}`
                : '/sign-up'
            }
            className="font-semibold text-[#1a1550] underline underline-offset-4 hover:text-[#b3320b]"
          >
            {isAr ? 'أنشئ حسابك' : 'Create your account'}
          </Link>
        </p>
      </div>

      {/* OAuth Buttons */}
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

      {/* Email Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (authMode === 'magic') {
            sendMagicSignInLink(false)
          } else {
            handlePasswordSignIn(e)
          }
        }}
        className="flex flex-col gap-3.5"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="signin-email" className="text-[13px] font-semibold text-[#1a1550]">
            {isAr ? 'البريد الإلكتروني' : 'Email'}
          </label>
          <input
            id="signin-email"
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
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-password" className="text-[13px] font-semibold text-[#1a1550]">
              {isAr ? 'كلمة المرور' : 'Password'}
            </label>
            <input
              id="signin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className="w-full rounded-[12px] bg-white px-3.5 min-h-[48px] text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none transition-shadow"
            />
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
                ? 'تسجيل الدخول'
                : 'Sign in'}
          </span>
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setError(null)
              setAuthMode(authMode === 'magic' ? 'password' : 'magic')
            }}
            className="text-[13px] font-medium text-[#524d7a] hover:text-[#1a1550] underline underline-offset-4"
          >
            {authMode === 'magic'
              ? isAr
                ? 'استخدم كلمة المرور'
                : 'Use password instead'
              : isAr
                ? 'استخدم رابط دخول سريع'
                : 'Use a sign-in link instead'}
          </button>

          <button
            type="button"
            onClick={() => setView('recover')}
            className="text-[13px] font-medium text-[#524d7a] hover:text-[#1a1550] underline underline-offset-4"
          >
            {isAr ? 'لا يمكنك الدخول؟' : "Can't sign in?"}
          </button>
        </div>
      </form>

      {/* Guest-to-account note */}
      <p className="text-[13px] leading-[18px] text-[#524d7a]">
        {isAr
          ? 'حجزت أو اشتريت كزائر سابقاً؟ استخدم نفس البريد الإلكتروني وستنتقل جلساتك معك.'
          : 'Booked or bought as a guest before? Use the same email and your sessions come with you.'}
      </p>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-7 animate-spin text-[#1a1550]" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  )
}
