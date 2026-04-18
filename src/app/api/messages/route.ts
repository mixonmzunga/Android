import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const messages = await db.message.findMany({ orderBy: { createdAt: 'desc' } })
    const contacts = await db.contact.findMany()
    const enriched = messages.map(m => ({ ...m, contact: contacts.find(c => c.id === m.contactId) || null }))
    return NextResponse.json(enriched)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const { contactId, text, type } = await req.json()
    const message = await db.message.create({ data: { contactId, text, type: type || 'sent' } })
    return NextResponse.json(message)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
