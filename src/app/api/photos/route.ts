import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const photos = await db.photo.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json(photos)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
