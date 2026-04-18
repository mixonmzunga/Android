import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const videos = await db.videoItem.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json(videos)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
