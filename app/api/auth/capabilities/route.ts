import { NextResponse } from 'next/server'
import { getAuthCapabilities } from '@/lib/auth'

export async function GET() {
  return NextResponse.json(getAuthCapabilities())
}
