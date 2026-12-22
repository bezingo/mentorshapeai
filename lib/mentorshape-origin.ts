const testOrigin = 'https://mentorshape-app.vercel.app'
export const customOrigin = 'https://mentorshape.life'
export const domainEnabled = process.env.VERCEL_ENV === 'production' &&
  [testOrigin, customOrigin].includes(process.env.NEXT_PUBLIC_APP_URL ?? '')

export function calendarOrigin(requestUrl: string) {
  if (domainEnabled && new URL(requestUrl).origin === customOrigin) return customOrigin
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
}
