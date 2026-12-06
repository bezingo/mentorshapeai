'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/base/buttons/button'
import { Textarea } from '@/components/ui/textarea'
import { FocusSummaryView, type FocusSummary } from './FocusSummaryView'

interface Review {
  revision: string
  notes: FocusSummary
  mentor_at: string | null
  mentee_at: string | null
}

interface Props {
  focusId: string
  role: 'mentor' | 'mentee'
  onRateMood: (rating: number) => Promise<void>
}

export function SessionReview({ focusId, role, onRateMood }: Props) {
  const url = '/api/focuses/' + focusId
  const [review, setReview] = useState<Review | null>(null)
  const [draft, setDraft] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoaded(false)
    setError('')
    async function load() {
      try {
        const res = await fetch(url + '/review', { signal: controller.signal, cache: 'no-store' })
        const body = await res.json()
        if (!res.ok) throw new Error(body.error)
        setReview(body.data)
        setDraft(body.data?.notes.summary ?? '')
        setLoaded(true)
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Could not load notes')
      }
    }
    void load()
    return () => controller.abort()
  }, [url, reload])

  async function submit(action: 'confirm' | 'edit' | 'generate') {
    setBusy(true)
    setError('')
    try {
      const ai = action === 'generate'
      const res = await fetch(url + (ai ? '/recap' : '/review'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ai ? { [role + '_notes']: draft } :
          { action, revision: review?.revision ?? null, text: draft }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error?.message ?? body.error)
      if (ai) setReload(n => n + 1)
      else {
        setReview(body.data)
        setDraft(body.data.notes.summary)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save notes')
    } finally {
      setBusy(false)
    }
  }

  const confirmed = Boolean(review?.mentor_at && review?.mentee_at)
  const mine = role === 'mentor' ? review?.mentor_at : review?.mentee_at
  const changed = draft.trim() !== (review?.notes.summary ?? '')
  return <section className="space-y-4" aria-label="Session notes review">
    {review && <FocusSummaryView summary={review.notes} userRole={role} onRateMood={onRateMood} />}
    {loaded && !confirmed && <div className="space-y-2">
      <label htmlFor="shared-notes" className="text-headline-medium">Shared session notes</label>
      <Textarea id="shared-notes" maxLength={10000} disabled={busy} value={draft} onChange={e => setDraft(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy || !changed || !draft.trim()} onClick={() => submit('edit')}>Save notes</Button>
        {!review && <Button disabled={busy || !draft.trim()} onClick={() => submit('generate')}>Generate AI recap</Button>}
        {review && <Button disabled={busy || changed || Boolean(mine)} onClick={() => submit('confirm')}>Confirm these notes</Button>}
      </div>
    </div>}
    {review && <p role="status" className="text-body-regular">{confirmed ? 'Both participants confirmed. Agreed steps are in the plan.' :
      mine ? 'You confirmed. Waiting for the other participant.' : 'Review the notes and steps, then confirm.'}</p>}
    {error && <p role="alert" className="text-text-error-primary">{error}</p>}
    {(error || review && !confirmed) && <Button disabled={busy} onClick={() => setReload(n => n + 1)}>Reload saved review</Button>}
  </section>
}
