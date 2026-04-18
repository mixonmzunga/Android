import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const ringtones = await db.ringtone.findMany()
    return NextResponse.json(ringtones)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
