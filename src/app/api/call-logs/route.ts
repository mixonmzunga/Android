import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const logs = await db.callLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(logs)
  } catch (error) {
    console.error('[call-logs GET]', error)
    return NextResponse.json({ error: 'Failed to fetch call logs' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, contactName, phoneNumber, type, duration } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!contactName || !phoneNumber) {
      return NextResponse.json({ error: 'contactName and phoneNumber are required' }, { status: 400 })
    }

    const log = await db.callLog.create({
      data: {
        deviceId,
        contactName,
        phoneNumber,
        type: type ?? 'outgoing',
        duration: duration ?? 0,
      },
    })
    return NextResponse.json(log, { status: 201 })
  } catch (error) {
    console.error('[call-logs POST]', error)
    return NextResponse.json({ error: 'Failed to create call log' }, { status: 500 })
  }
}
