import { z } from 'zod'
import type { ProfileData } from '@/lib/ai/profile-builder'

const text = z.string().nullish()
const date = z.object({ start: text, end: text }).nullish()
const profile = z.object({
  author: z.object({ display_name: text, bio: text }),
  background: z.object({
    summary: text,
    experiences: z.array(z.object({
      company: z.object({ name: text }).nullish(), title: text, description: text, date,
    })).nullish(),
    educations: z.array(z.object({ school: text, degree: text, date })).nullish(),
    skills: z.array(z.object({ skill: text })).nullish(),
  }),
})

export async function importSocialCrawlProfile(url: string, key: string): Promise<ProfileData> {
  const endpoint = new URL('https://www.socialcrawl.dev/v1/linkedin/profile/all')
  endpoint.searchParams.set('url', url)
  const response = await fetch(endpoint, {
    headers: { 'x-api-key': key.trim() },
    cache: 'no-store',
    signal: AbortSignal.timeout(25_000),
  })
  if (response.status === 404) throw new Error('Profile is private or unavailable')
  if (response.status === 429) throw new Error('Rate limit reached')
  if (!response.ok) throw new Error('LinkedIn import is temporarily unavailable')
  const result = profile.safeParse((await response.json()).data)
  if (!result.success || !result.data.author.display_name) throw new Error('Profile is private or unavailable')
  const { author, background } = result.data
  return {
    display_name: author.display_name ?? null,
    headline: author.bio ?? null,
    bio: background.summary ?? null,
    skills: (background.skills || []).flatMap(row => row.skill ? [row.skill] : []),
    work_experiences: (background.experiences || []).flatMap(row =>
      row.company?.name && row.title ? [{
        company: row.company.name, title: row.title, description: row.description ?? null,
        start_date: row.date?.start ?? null, end_date: row.date?.end ?? null,
      }] : []),
    educations: (background.educations || []).flatMap(row => row.school ? [{
      institution: row.school, degree: row.degree ?? null,
      start_date: row.date?.start ?? null, end_date: row.date?.end ?? null,
    }] : []),
  }
}
