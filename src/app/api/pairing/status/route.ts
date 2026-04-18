import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/pairing/status?sessionId=xxx — Check pairing session status
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId is required' }, { status: 400 })
  }

  try {
    const session = await db.pairingSession.findUnique({
      where: { id: sessionId },
      include: { device: true },
    })

    if (!session) {
      return NextResponse.json({ status: 'expired' }, { status: 404 })
    }

    // Check if expired
    if (session.expiresAt < new Date() && session.status === 'pending') {
      await db.pairingSession.update({ where: { id: session.id }, data: { status: 'expired' } })
      return NextResponse.json({ status: 'expired' })
    }

    const response: Record<string, unknown> = { status: session.status }

    if (session.status === 'confirmed' && session.device) {
      response.deviceInfo = {
        name: session.device.name,
        model: session.device.model,
        androidVersion: session.device.androidVersion,
      }
      response.deviceId = session.device.id
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Pairing status error:', error)
    return NextResponse.json({ error: 'Failed to check pairing status' }, { status: 500 })
  }
}
