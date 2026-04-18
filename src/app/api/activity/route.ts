import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const activities = await db.activity.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })
    return NextResponse.json(activities)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const activity = await db.activity.create({ data: body })
    return NextResponse.json(activity)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
