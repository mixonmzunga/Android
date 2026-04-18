import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generatePairingToken, createRateLimiter } from '@/lib/auth'

const rateLimit = createRateLimiter({ windowMs: 60_000, maxRequests: 10 })

// POST /api/pairing/create — Create a new pairing session
export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const rl = rateLimit(ip)
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const token = generatePairingToken()
    const expiresIn = 300 // 5 minutes
    const expiresAt = new Date(Date.now() + expiresIn * 1000)
    const qrData = `droidcontrol://pair?token=${token}`

    const session = await db.pairingSession.create({
      data: { token, qrData, status: 'pending', expiresAt },
    })

    return NextResponse.json({
      sessionId: session.id,
      token: session.token,
      qrData: session.qrData,
      expiresIn,
    }, { status: 201 })
  } catch (error) {
    console.error('Pairing create error:', error)
    return NextResponse.json({ error: 'Failed to create pairing session' }, { status: 500 })
  }
}
