import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined
    const album = req.nextUrl.searchParams.get('album') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId
    if (album) where.album = album

    const photos = await db.photo.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(photos)
  } catch (error) {
    console.error('[photos GET]', error)
    return NextResponse.json({ error: 'Failed to fetch photos' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, name, url, size, album, width, height } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!name || !url) {
      return NextResponse.json({ error: 'name and url are required' }, { status: 400 })
    }

    const photo = await db.photo.create({
      data: {
        deviceId,
        name,
        url,
        size: size ?? 0,
        album: album ?? 'Camera',
        width: width ?? 1920,
        height: height ?? 1080,
      },
    })
    return NextResponse.json(photo, { status: 201 })
  } catch (error) {
    console.error('[photos POST]', error)
    return NextResponse.json({ error: 'Failed to create photo' }, { status: 500 })
  }
}
