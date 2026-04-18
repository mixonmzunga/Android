import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const tracks = await db.musicTrack.findMany({ orderBy: { title: 'asc' } })
    return NextResponse.json(tracks)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
