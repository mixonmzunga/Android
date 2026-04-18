import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined

    const where: Record<string, unknown> = {
      mimeType: { startsWith: 'video/' },
    }
    if (deviceId) where.deviceId = deviceId

    const videos = await db.file.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(videos)
  } catch (error) {
    console.error('[videos GET]', error)
    return NextResponse.json({ error: 'Failed to fetch videos' }, { status: 500 })
  }
}
