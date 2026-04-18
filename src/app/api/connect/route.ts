import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'

export async function GET() {
  try {
    const token = randomUUID()
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
    const session = await db.qrSession.create({
      data: { token, expiresAt },
    })
    return NextResponse.json({
      sessionId: session.id,
      token: session.token,
      connectUrl: `droidcontrol://connect?token=${session.token}`,
      expiresIn: 300,
    })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const { sessionId, action, email, password } = await req.json()

    if (action === 'sign-in') {
      // Simple mock: any email/password works
      if (email && password) {
        return NextResponse.json({
          success: true,
          deviceInfo: { name: 'Samsung Galaxy S24', model: 'SM-S921B', android: '14' },
        })
      }
      return NextResponse.json({ success: false, error: 'Invalid credentials' })
    }

    const session = await db.qrSession.findUnique({ where: { id: sessionId } })
    if (!session) return NextResponse.json({ status: 'expired' })

    if (action === 'simulate-connect') {
      const info = JSON.stringify({ name: 'Samsung Galaxy S24', model: 'SM-S921B', android: '14' })
      await db.qrSession.update({ where: { id: sessionId }, data: { connected: true, deviceInfo: info } })
      return NextResponse.json({
        status: 'connected',
        deviceInfo: { name: 'Samsung Galaxy S24', model: 'SM-S921B', android: '14' },
      })
    }

    if (action === 'check') {
      if (session.connected) {
        const deviceInfo = session.deviceInfo ? JSON.parse(session.deviceInfo) : null
        return NextResponse.json({ status: 'connected', deviceInfo })
      }
      return NextResponse.json({ status: 'waiting' })
    }

    return NextResponse.json({ status: 'waiting' })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
