import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const path = req.nextUrl.searchParams.get('path') || '/sdcard'
    const files = await db.fileItem.findMany({
      where: { path: { startsWith: path } },
    })
    // Filter to only show direct children
    const filtered = files.filter(f => {
      const relative = f.path.slice(path.length)
      if (!relative) return false
      if (relative.startsWith('/')) {
        const afterSlash = relative.slice(1)
        return !afterSlash.includes('/')
      }
      return !relative.includes('/')
    })
    return NextResponse.json(filtered)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const files = formData.getAll('files')
    const created = []
    for (const file of files) {
      if (file instanceof File) {
        const f = await db.fileItem.create({ data: { name: file.name, path: `/sdcard/Upload/${file.name}`, size: file.size, type: 'file', mimeType: file.type } })
        created.push(f)
      }
    }
    return NextResponse.json(created)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
