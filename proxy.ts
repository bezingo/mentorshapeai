import { NextRequest, NextResponse } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'

/**
 * Route protection (Next.js 16 `proxy.ts`, formerly `middleware.ts`).
 */

const publicRoutes = [
  '/',
  '/sign-in',
  '/sign-up',
  '/recover',
  '/join',
  '/guardian-consent',
  '/onboarding',
  '/onboarding/demo',
  '/g/',
  '/m/',
  '/s/',
  // Marketing pages
  '/pricing',
  '/for-schools',
  '/for-mentors',
  '/about',
  '/privacy',
  '/terms',
  // Public & machine-auth API routes
  '/api/auth/',
  '/api/public/',
  '/api/webhook/',
  '/api/webhooks/',
  '/api/cron/',
  '/api/guardian-consent/',
  '/api/onboarding/',
]

const isPublicRoute = (pathname: string): boolean => {
  return publicRoutes.some((route) => {
    if (route === '/') {
      return pathname === '/'
    }
    if (route.endsWith('/')) {
      return pathname === route.slice(0, -1) || pathname.startsWith(route)
    }
    return pathname === route || pathname.startsWith(route + '/')
  })
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  const sessionCookie = getSessionCookie(request)

  if (!sessionCookie) {
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(signInUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api(?!/auth))(.*)',
  ],
}
