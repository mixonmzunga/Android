import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generatePairingToken, generateAccessToken } from '@/lib/auth'

// GET /api/connect — Create a new pairing session (web initiates)
export async function GET() {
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
      connectUrl: session.qrData,
      expiresIn,
    })
  } catch (error) {
    console.error('Connect create error:', error)
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
  }
}

// POST /api/connect — Check pairing status or simulate connection
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sessionId, action } = body

    // Check pairing status
    if (action === 'check' && sessionId) {
      const session = await db.pairingSession.findUnique({
        where: { id: sessionId },
        include: { device: true },
      })

      if (!session) {
        return NextResponse.json({ status: 'expired' })
      }

      if (session.expiresAt < new Date() && session.status === 'pending') {
        await db.pairingSession.update({ where: { id: session.id }, data: { status: 'expired' } })
        return NextResponse.json({ status: 'expired' })
      }

      if (session.status === 'confirmed' && session.device) {
        const accessToken = await generateAccessToken(session.device.id)
        return NextResponse.json({
          status: 'connected',
          deviceInfo: {
            name: session.device.name,
            model: session.device.model,
            android: session.device.androidVersion,
          },
          accessToken,
          deviceId: session.device.id,
        })
      }

      if (session.status === 'scanned') {
        return NextResponse.json({ status: 'connecting' })
      }

      return NextResponse.json({ status: session.status })
    }

    // Simulate scan (for demo/testing)
    if (action === 'simulate-connect' && sessionId) {
      const session = await db.pairingSession.findUnique({ where: { id: sessionId } })
      if (!session) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 })
      }

      // Mark as scanned first
      await db.pairingSession.update({
        where: { id: sessionId },
        data: { status: 'scanned' },
      })

      // Use the demo device or create one
      let device = await db.device.findFirst({ where: { apiKey: 'dk_live_demo_samsung_galaxy_s24' } })

      if (!device) {
        // Create demo device inline
        const { generateApiKey } = await import('@/lib/auth')
        device = await db.device.create({
          data: {
            name: 'Samsung Galaxy S24',
            model: 'SM-S921B',
            androidVersion: '14',
            apiKey: 'dk_live_demo_samsung_galaxy_s24',
            status: 'online',
            lastSeen: new Date(),
            battery: 87,
            storageUsed: 64,
            storageTotal: 256,
            ramUsed: 3.2,
            ramTotal: 8,
            wifiEnabled: true,
            bluetoothOn: true,
            networkType: '5G',
          },
        })
      }

      // Confirm the pairing
      await db.pairingSession.update({
        where: { id: sessionId },
        data: { status: 'confirmed', deviceId: device.id },
      })

      // Update device status to online
      await db.device.update({
        where: { id: device.id },
        data: { status: 'online', lastSeen: new Date() },
      })

      return NextResponse.json({ success: true, status: 'confirmed' })
    }

    // Sign in with email/password (simplified for demo)
    if (action === 'sign-in') {
      const { email, password } = body
      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 })
      }

      // For demo: find any existing device
      let device = await db.device.findFirst({ where: { apiKey: 'dk_live_demo_samsung_galaxy_s24' } })
      if (!device) {
        device = await db.device.findFirst()
      }

      if (device) {
        const accessToken = await generateAccessToken(device.id)
        return NextResponse.json({
          success: true,
          deviceInfo: {
            name: device.name,
            model: device.model,
            android: device.androidVersion,
          },
          accessToken,
          deviceId: device.id,
        })
      }

      return NextResponse.json({ error: 'No device found. Please pair a device first.' }, { status: 404 })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Connect POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
