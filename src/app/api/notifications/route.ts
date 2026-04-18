import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const notifications = await db.notification.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json(notifications)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function PATCH(req: Request) {
  try {
    const { read } = await req.json()
    await db.notification.updateMany({ data: { read: read ?? true } })
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
