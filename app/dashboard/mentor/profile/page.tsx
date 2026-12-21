'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { buttonClass } from '@/components/dashboard/ui'
import { LoadErrorPanel, PageHeader, PageShell, SkeletonPanels } from '@/components/dashboard/page-kit'
import { getPagesCopy } from '@/components/dashboard/pages-copy'
import { useI18n } from '@/lib/i18n'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { ExternalLink, Loader2, RefreshCw, Save, X } from 'lucide-react'

interface MentorProfile {
  display_name: string
  headline: string
  bio: string
  public_handle: string
  expertise_areas: string[]
  languages: string[]
  timezone: string
  years_of_experience: number
}

const EXPERTISE_SUGGESTIONS = [
  'Career Coaching', 'Technical Mentoring', 'Leadership Development',
  'Startup Guidance', 'Product Management', 'Engineering Management',
  'UX/UI Design', 'Data Science', 'Marketing Strategy', 'Sales',
  'Business Development', 'Entrepreneurship', 'Personal Branding',
  'Interview Preparation', 'Resume Review', 'Networking'
]

export default function MentorProfilePage() {
  const [profile, setProfile] = useState<MentorProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [newExpertise, setNewExpertise] = useState('')
  const { toast } = useToast()
  const { locale } = useI18n()
  const copy = getPagesCopy(locale)
  const c = copy.mentorProfile

  const fetchProfile = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/profile/me')
      if (response.ok) {
        const data = await response.json()
        setProfile({
          display_name: data.data.display_name || '',
          headline: data.data.headline || '',
          bio: data.data.bio || '',
          public_handle: data.data.public_handle || '',
          expertise_areas: data.data.expertise_areas || [],
          languages: data.data.languages || [],
          timezone: data.data.timezone || 'UTC',
          years_of_experience: data.data.years_of_experience || 0
        })
      }
    } catch (error) {
      console.error('Mentor details: could not load the profile:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void fetchProfile()
    // Runs once: the profile is loaded when the page opens.
  }, [])

  const handleSave = async () => {
    if (!profile) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/profile/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: profile.display_name,
          headline: profile.headline,
          bio: profile.bio,
          expertise_areas: profile.expertise_areas,
          languages: profile.languages,
          timezone: profile.timezone,
          years_of_experience: profile.years_of_experience
        })
      })

      if (response.ok) {
        toast({ title: c.saved })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save profile',
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const addExpertise = (expertise: string) => {
    if (!profile || profile.expertise_areas.includes(expertise)) return
    setProfile({
      ...profile,
      expertise_areas: [...profile.expertise_areas, expertise]
    })
    setNewExpertise('')
  }

  const removeExpertise = (expertise: string) => {
    if (!profile) return
    setProfile({
      ...profile,
      expertise_areas: profile.expertise_areas.filter(e => e !== expertise)
    })
  }

  if (isLoading) {
    return (
      <PageShell>
        <PageHeader title={c.title} description={c.description} />
        <SkeletonPanels count={2} label={copy.profile.loading} />
      </PageShell>
    )
  }

  if (!profile) {
    return (
      <PageShell>
        <PageHeader title={c.title} description={c.description} />
        <LoadErrorPanel
          title={copy.profile.errorTitle}
          body={copy.profile.errorBody}
          actions={
            <button type="button" onClick={() => void fetchProfile()} className={buttonClass('primary', 'md')}>
              <RefreshCw className="size-4" aria-hidden />
              {copy.common.tryAgain}
            </button>
          }
        />
      </PageShell>
    )
  }

  return (
    <PageShell>
      <PageHeader
        title={c.title}
        description={c.description}
        actions={
          <>
            {profile.public_handle ? (
              <Link
                href={`/m/${profile.public_handle}`}
                target="_blank"
                rel="noreferrer"
                className={buttonClass('secondary', 'md')}
              >
                <ExternalLink className="size-4" aria-hidden />
                {copy.collaborations.openLink}
              </Link>
            ) : null}
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={buttonClass('accent', 'md', 'disabled:cursor-not-allowed disabled:opacity-60')}
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
              ) : (
                <Save className="size-4" aria-hidden />
              )}
              {isSaving ? c.saving : c.save}
            </button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Your name and headline shown on your profile
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="display_name">Display Name</Label>
              <Input
                id="display_name"
                value={profile.display_name}
                onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="headline">Headline</Label>
              <Input
                id="headline"
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                placeholder="e.g., Senior Engineer at Google | Career Coach"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="years">Years of Experience</Label>
              <Input
                id="years"
                type="number"
                min={0}
                max={50}
                value={profile.years_of_experience}
                onChange={(e) => setProfile({ ...profile, years_of_experience: parseInt(e.target.value) || 0 })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Bio */}
        <Card>
          <CardHeader>
            <CardTitle>Bio</CardTitle>
            <CardDescription>
              Tell mentees about yourself and your experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Write about your background, experience, and what you can help mentees with..."
              className="min-h-[200px]"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {profile.bio.length}/1000 characters
            </p>
          </CardContent>
        </Card>

        {/* Expertise Areas */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Expertise Areas</CardTitle>
            <CardDescription>
              Areas where you can mentor others
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {profile.expertise_areas.map((expertise) => (
                <Badge key={expertise} variant="secondary" className="gap-1">
                  {expertise}
                  <button
                    type="button"
                    onClick={() => removeExpertise(expertise)}
                    aria-label={`Remove ${expertise}`}
                    className="ms-1 rounded-full hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus"
                  >
                    <X className="h-3 w-3" aria-hidden />
                  </button>
                </Badge>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                value={newExpertise}
                onChange={(e) => setNewExpertise(e.target.value)}
                placeholder="Add custom expertise..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newExpertise.trim()) {
                    e.preventDefault()
                    addExpertise(newExpertise.trim())
                  }
                }}
              />
              <Button
                variant="outline"
                onClick={() => newExpertise.trim() && addExpertise(newExpertise.trim())}
                disabled={!newExpertise.trim()}
              >
                Add
              </Button>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">Suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {EXPERTISE_SUGGESTIONS
                  .filter(s => !profile.expertise_areas.includes(s))
                  .slice(0, 8)
                  .map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => addExpertise(suggestion)}
                      className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus"
                    >
                      <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
                        + {suggestion}
                      </Badge>
                    </button>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
