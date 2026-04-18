import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const deviceId = searchParams.get('deviceId')

    const messages = await db.message.findMany({
      where: deviceId ? { deviceId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { contact: true },
    })
    return NextResponse.json(messages)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const { deviceId, contactId, text, type } = await req.json()
    if (!deviceId || !contactId || !text) {
      return NextResponse.json({ error: 'deviceId, contactId, text are required' }, { status: 400 })
    }
    const message = await db.message.create({
      data: { deviceId, contactId, text, type: type || 'sent' },
    })
    return NextResponse.json(message)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
