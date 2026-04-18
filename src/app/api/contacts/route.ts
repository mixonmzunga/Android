import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get('search') || ''
    const contacts = await db.contact.findMany({
      where: search ? { name: { contains: search } } : undefined,
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(contacts)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const contact = await db.contact.create({ data: body })
    return NextResponse.json(contact)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
