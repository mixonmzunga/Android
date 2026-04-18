import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const settings = await db.setting.findMany()
    const obj: Record<string, string> = {}
    settings.forEach(s => { obj[s.key] = s.value })
    return NextResponse.json(obj)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function PATCH(req: Request) {
  try {
    const { key, value } = await req.json()
    const setting = await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } })
    return NextResponse.json(setting)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
