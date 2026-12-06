import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentProfile } from '@/lib/auth-helpers'
import { createServiceClient } from '@/lib/supabase/service'

const action = z.discriminatedUnion('action', [
  z.object({ action: z.literal('edit'), revision: z.string().uuid().nullable(), text: z.string().trim().min(1).max(10000) }),
  z.object({ action: z.literal('confirm'), revision: z.string().uuid() }),
])
type Context = { params: Promise<{ id: string }> }

async function review(ctx: Context, input: z.infer<typeof action> | { action: 'read' }) {
  const profile = await getCurrentProfile()
  if (!profile) return NextResponse.json({ error: 'Sign in to review notes' }, { status: 401 })
  const { id } = await ctx.params
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid session' }, { status: 400 })
  const { data, error } = await createServiceClient().rpc('review_session_notes', {
    p_focus: id, p_profile: profile.id, p_action: input.action,
    p_revision: 'revision' in input ? input.revision : null,
    p_text: input.action === 'edit' ? input.text : null,
  })
  if (error) {
    const status = { PT400: 400, PT404: 404, PT409: 409 }[error.code] ?? 500
    return NextResponse.json({ error: status === 500 ? 'Unable to load or save the review' : error.message }, { status })
  }
  return NextResponse.json({ data }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export function GET(_req: NextRequest, ctx: Context) {
  return review(ctx, { action: 'read' })
}

export async function POST(req: NextRequest, ctx: Context) {
  const parsed = action.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review request' }, { status: 400 })
  return review(ctx, parsed.data)
}
