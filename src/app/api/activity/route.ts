import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const activities = await db.activity.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return NextResponse.json(activities)
  } catch (error) {
    console.error('[activity GET]', error)
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, text, icon, status } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 })
    }

    const activity = await db.activity.create({
      data: {
        deviceId,
        text,
        icon: icon ?? '📋',
        status: status ?? 'completed',
      },
    })
    return NextResponse.json(activity, { status: 201 })
  } catch (error) {
    console.error('[activity POST]', error)
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 })
  }
}
