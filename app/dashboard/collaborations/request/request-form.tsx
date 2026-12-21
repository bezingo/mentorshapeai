'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { buttonClass } from '@/components/dashboard/ui'

interface Offer { id: string; mentorId: string; label: string }
export function RequestForm({goals, offers, initialOffer}: {
  goals: {id: string; title: string}[]; offers: Offer[]; initialOffer?: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const field = 'mt-1 block w-full rounded-ms-sm border border-ms-line bg-ms-surface-000 p-2'
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const offer = offers.find(o => o.id === form.get('offer'))
    if (!offer || busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/collaborations', {method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({goal_id: form.get('goal'), offer_id: offer.id, mentor_profile_id: offer.mentorId, request_message: form.get('question')})})
      const body = await res.json()
      if (!res.ok) throw new Error(body.error?.message || 'Your request could not be sent.')
      router.push('/dashboard/collaborations/' + body.data.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Try again.')
      setBusy(false)
    }
  }
  return <form onSubmit={send} className="grid max-w-xl gap-4">
    <label>Free offer<select name="offer" defaultValue={initialOffer} className={field} required>{offers.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
    <label>Your goal<select name="goal" className={field} required>{goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}</select></label>
    <label>What question would you like to discuss?<textarea name="question" className={field} required maxLength={2000} /></label>
    {error && <p role="alert">{error}</p>}
    <button className={buttonClass('primary', 'md')} disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
  </form>
}
