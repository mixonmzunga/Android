import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const apps = await db.app.findMany({
      where,
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(apps)
  } catch (error) {
    console.error('[apps GET]', error)
    return NextResponse.json({ error: 'Failed to fetch apps' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { id, deviceId, installed } = body

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    // If toggling installed status for an existing app
    if (installed !== undefined) {
      const app = await db.app.update({
        where: { id },
        data: { installed },
      })
      return NextResponse.json(app)
    }

    // Creating a new app requires deviceId
    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }

    const { name, packageName, version, size, system, installedAt } = body
    if (!name || !packageName) {
      return NextResponse.json({ error: 'name and packageName are required' }, { status: 400 })
    }

    const app = await db.app.create({
      data: {
        deviceId,
        name,
        packageName,
        version: version ?? '1.0',
        size: size ?? 0,
        installed: true,
        system: system ?? false,
        installedAt: installedAt ? new Date(installedAt) : new Date(),
      },
    })
    return NextResponse.json(app, { status: 201 })
  } catch (error) {
    console.error('[apps POST]', error)
    return NextResponse.json({ error: 'Failed to update app' }, { status: 500 })
  }
}
