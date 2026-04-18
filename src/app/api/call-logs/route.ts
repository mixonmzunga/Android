import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const logs = await db.callLog.findMany({ orderBy: { createdAt: 'desc' } })
    const contacts = await db.contact.findMany()
    const enriched = logs.map(l => ({ ...l, contact: contacts.find(c => c.id === l.contactId) || null }))
    return NextResponse.json(enriched)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
