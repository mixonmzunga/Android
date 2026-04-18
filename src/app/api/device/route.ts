import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/device — Get first device info (compatibility route)
export async function GET() {
  try {
    const device = await db.device.findFirst()
    if (!device) {
      return NextResponse.json({ error: 'No device found' }, { status: 404 })
    }
    return NextResponse.json(device)
  } catch (error) {
    console.error('Device GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch device' }, { status: 500 })
  }
}
