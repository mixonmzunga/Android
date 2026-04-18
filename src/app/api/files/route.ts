import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined
    const path = req.nextUrl.searchParams.get('path') || '/sdcard'

    const where: Record<string, unknown> = { path: { startsWith: path } }
    if (deviceId) where.deviceId = deviceId

    const files = await db.file.findMany({ where })

    // Filter to only show direct children of the requested path
    const filtered = files.filter((f) => {
      const relative = f.path.slice(path.length)
      if (!relative) return false
      if (relative.startsWith('/')) {
        const afterSlash = relative.slice(1)
        return !afterSlash.includes('/')
      }
      return !relative.includes('/')
    })

    return NextResponse.json(filtered)
  } catch (error) {
    console.error('[files GET]', error)
    return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const deviceId = formData.get('deviceId') as string | null

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }

    const files = formData.getAll('files')
    const created = []

    for (const file of files) {
      if (file instanceof File) {
        const f = await db.file.create({
          data: {
            deviceId,
            name: file.name,
            path: `/sdcard/Upload/${file.name}`,
            size: file.size,
            type: 'file',
            mimeType: file.type || null,
          },
        })
        created.push(f)
      }
    }

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('[files POST]', error)
    return NextResponse.json({ error: 'Failed to upload files' }, { status: 500 })
  }
}
