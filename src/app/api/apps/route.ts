import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const apps = await db.app.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(apps)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const { id, installed } = await req.json()
    const app = await db.app.update({ where: { id }, data: { installed } })
    return NextResponse.json(app)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
