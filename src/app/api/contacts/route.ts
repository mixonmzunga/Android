import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const deviceId = req.nextUrl.searchParams.get('deviceId') || undefined
    const search = req.nextUrl.searchParams.get('search') || ''

    const where: Record<string, unknown> = {}
    if (deviceId) where.deviceId = deviceId
    if (search) where.name = { contains: search }

    const contacts = await db.contact.findMany({
      where,
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(contacts)
  } catch (error) {
    console.error('[contacts GET]', error)
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { deviceId, name, phone, email, avatar, favorite } = body

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
    }
    if (!name || !phone) {
      return NextResponse.json({ error: 'name and phone are required' }, { status: 400 })
    }

    const contact = await db.contact.create({
      data: {
        deviceId,
        name,
        phone,
        email: email ?? null,
        avatar: avatar ?? null,
        favorite: favorite ?? false,
      },
    })
    return NextResponse.json(contact, { status: 201 })
  } catch (error) {
    console.error('[contacts POST]', error)
    return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 })
  }
}
