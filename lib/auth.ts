import { customOrigin, domainEnabled } from './mentorshape-origin'
import { betterAuth } from 'better-auth'
import { magicLink } from 'better-auth/plugins'
import { Pool } from 'pg'
import { sendEmail, isEmailConfigured } from '@/lib/email/client'

/**
 * Better Auth configuration
 *
 * Authentication methods:
 * - Magic link (passwordless sign-in via Resend)
 * - Email/password (fallback & existing accounts)
 * - Social OAuth (Google, Apple, LinkedIn when configured via env vars)
 *
 * Database: Postgres via Supabase (using SUPABASE_DB_URL with pg Pool)
 */

const isLocalhost =
  process.env.SUPABASE_DB_URL?.includes('localhost') ||
  process.env.SUPABASE_DB_URL?.includes('127.0.0.1')

const createDatabasePool = (): Pool | undefined => {
  const connectionString = process.env.SUPABASE_DB_URL
  if (!connectionString) {
    return undefined
  }

  return new Pool({
    connectionString,
    ssl: isLocalhost ? false : { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 10000,
  })
}

export interface AuthCapabilities {
  google: boolean
  apple: boolean
  linkedin: boolean
  emailConfigured: boolean
}

export function getAuthCapabilities(): AuthCapabilities {
  return {
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    apple: Boolean(process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET),
    linkedin: Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET),
    emailConfigured: isEmailConfigured(),
  }
}

const getSocialProviders = () => {
  const providers: Record<string, { clientId: string; clientSecret: string }> = {}

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }
  }
  if (process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET) {
    providers.apple = {
      clientId: process.env.APPLE_CLIENT_ID,
      clientSecret: process.env.APPLE_CLIENT_SECRET,
    }
  }
  if (process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET) {
    providers.linkedin = {
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
    }
  }

  return Object.keys(providers).length > 0 ? providers : undefined
}

const previewOrigin =
  process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
    ? 'https://' + process.env.VERCEL_URL
    : undefined

const pool = createDatabasePool()

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  socialProviders: getSocialProviders(),
  plugins: [
    magicLink({
      expiresIn: 60 * 15, // 15 minutes
      sendMagicLink: async ({ email, url }) => {
        await sendEmail({
          to: email,
          subject: 'Your mentorshape sign-in link',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #f3f3fa; border-radius: 20px; color: #1a1550;">
              <div style="font-size: 20px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 24px;">mentorshape</div>
              <h1 style="font-size: 26px; line-height: 1.2; margin: 0 0 12px; color: #1a1550;">Sign in to mentorshape</h1>
              <p style="font-size: 15px; line-height: 1.5; color: #524d7a; margin: 0 0 24px;">
                Use this link to continue on this device. It works for 15 minutes and can only be used once.
              </p>
              <a href="${url}" style="display: inline-block; background: #1a1550; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 999px;">
                Continue to mentorshape
              </a>
              <p style="font-size: 12px; color: #7f7ca8; margin-top: 28px;">
                If you didn't request this link, you can safely ignore this email.
              </p>
            </div>
          `.trim(),
          text: `Sign in to mentorshape (link expires in 15 minutes): ${url}`,
        })
      },
    }),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes
    },
  },
  baseURL: domainEnabled ? {
    allowedHosts: ['mentorshape-app.vercel.app', new URL(customOrigin).host],
    protocol: 'https',
    fallback: process.env.NEXT_PUBLIC_APP_URL,
  } : previewOrigin ||
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET || 'placeholder-secret-for-build',
  trustedOrigins: Array.from(
    new Set(
      [
        domainEnabled ? customOrigin : undefined,
        previewOrigin,
        process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : undefined,
        process.env.BETTER_AUTH_URL,
        process.env.NEXT_PUBLIC_APP_URL,
        'http://localhost:3000',
      ].filter((origin): origin is string => Boolean(origin))
    )
  ),
})

export type Session = typeof auth.$Infer.Session
export type User = typeof auth.$Infer.Session.user
