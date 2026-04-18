import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const notifications = await db.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(notifications)
  } catch (error) {
    console.error('[notifications GET]', error)
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, appName, title, text, type } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!appName || !title || !text) {
      return NextResponse.json({ error: 'appName, title, and text are required' }, { status: 400 })
    }

    const notification = await db.notification.create({
      data: {
        deviceId,
        appName,
        title,
        text,
        type: type ?? 'info',
        read: false,
      },
    })
    return NextResponse.json(notification, { status: 201 })
  } catch (error) {
    console.error('[notifications POST]', error)
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const { deviceId, id, read } = await req.json()

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }

    // If an id is provided, mark a single notification; otherwise mark all for the device
    if (id) {
      await db.notification.update({
        where: { id },
        data: { read: read ?? true },
      })
    } else {
      await db.notification.updateMany({
        where: { deviceId },
        data: { read: read ?? true },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[notifications PATCH]', error)
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 })
  }
}
