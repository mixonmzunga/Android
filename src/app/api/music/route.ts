import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId

    const tracks = await db.musicTrack.findMany({
      where,
      orderBy: { title: 'asc' },
    })
    return NextResponse.json(tracks)
  } catch (error) {
    console.error('[music GET]', error)
    return NextResponse.json({ error: 'Failed to fetch music tracks' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, title, artist, album, duration, url, coverArt } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!title || !url) {
      return NextResponse.json({ error: 'title and url are required' }, { status: 400 })
    }

    const track = await db.musicTrack.create({
      data: {
        deviceId,
        title,
        artist: artist ?? '',
        album: album ?? '',
        duration: duration ?? 0,
        url,
        coverArt: coverArt ?? null,
      },
    })
    return NextResponse.json(track, { status: 201 })
  } catch (error) {
    console.error('[music POST]', error)
    return NextResponse.json({ error: 'Failed to create music track' }, { status: 500 })
  }
}
