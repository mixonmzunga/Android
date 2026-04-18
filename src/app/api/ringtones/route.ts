import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const ringtones = await db.ringtone.findMany({ where })
    return NextResponse.json(ringtones)
  } catch (error) {
    console.error('[ringtones GET]', error)
    return NextResponse.json({ error: 'Failed to fetch ringtones' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, name, duration, category, url } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!name || !url) {
      return NextResponse.json({ error: 'name and url are required' }, { status: 400 })
    }

    const ringtone = await db.ringtone.create({
      data: {
        deviceId,
        name,
        duration: duration ?? 0,
        category: category ?? 'default',
        url,
      },
    })
    return NextResponse.json(ringtone, { status: 201 })
  } catch (error) {
    console.error('[ringtones POST]', error)
    return NextResponse.json({ error: 'Failed to create ringtone' }, { status: 500 })
  }
}
