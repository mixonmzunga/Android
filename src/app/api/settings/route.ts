import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const settings = await db.setting.findMany({ where })
    const obj: Record<string, string> = {}
    settings.forEach((s) => {
      obj[s.key] = s.value
    })
    return NextResponse.json(obj)
  } catch (error) {
    console.error('[settings GET]', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const { deviceId, key, value } = await req.json()

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!key || value === undefined) {
      return NextResponse.json({ error: 'key and value are required' }, { status: 400 })
    }

    // Upsert using the compound unique key @@unique([deviceId, key])
    const setting = await db.setting.upsert({
      where: {
        deviceId_key: { deviceId, key },
      },
      update: { value },
      create: { deviceId, key, value },
    })
    return NextResponse.json(setting)
  } catch (error) {
    console.error('[settings PATCH]', error)
    return NextResponse.json({ error: 'Failed to update setting' }, { status: 500 })
  }
}
