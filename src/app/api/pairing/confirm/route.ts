import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateApiKey, generateAccessToken, generateRefreshToken } from '@/lib/auth'

// POST /api/pairing/confirm — Android confirms pairing after scanning QR
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { token, deviceInfo } = body

    if (!token || !deviceInfo) {
      return NextResponse.json({ error: 'token and deviceInfo are required' }, { status: 400 })
    }

    if (!deviceInfo.name || !deviceInfo.model || !deviceInfo.androidVersion) {
      return NextResponse.json({ error: 'deviceInfo must include name, model, androidVersion' }, { status: 400 })
    }

    // Find the pairing session
    const session = await db.pairingSession.findUnique({ where: { token } })

    if (!session) {
      return NextResponse.json({ error: 'Invalid pairing token' }, { status: 404 })
    }

    if (session.status !== 'pending') {
      return NextResponse.json({ error: `Session already ${session.status}` }, { status: 400 })
    }

    if (session.expiresAt < new Date()) {
      await db.pairingSession.update({ where: { id: session.id }, data: { status: 'expired' } })
      return NextResponse.json({ error: 'Pairing session expired' }, { status: 410 })
    }

    // Create device with API key
    const apiKey = generateApiKey()
    const device = await db.device.create({
      data: {
        name: deviceInfo.name,
        model: deviceInfo.model,
        androidVersion: deviceInfo.androidVersion,
        fcmToken: deviceInfo.fcmToken || null,
        apiKey,
        status: 'online',
        lastSeen: new Date(),
        battery: deviceInfo.battery || 100,
        storageUsed: deviceInfo.storageUsed || 0,
        storageTotal: deviceInfo.storageTotal || 128,
        ramUsed: deviceInfo.ramUsed || 0,
        ramTotal: deviceInfo.ramTotal || 8,
        wifiEnabled: deviceInfo.wifiEnabled ?? true,
        bluetoothOn: deviceInfo.bluetoothOn ?? false,
        networkType: deviceInfo.networkType || 'unknown',
      },
    })

    // Update pairing session
    await db.pairingSession.update({
      where: { id: session.id },
      data: { status: 'confirmed', deviceId: device.id },
    })

    // Generate JWT tokens for web access
    const accessToken = await generateAccessToken(device.id)
    const refreshToken = await generateRefreshToken(device.id)

    // Create web session
    await db.webSession.create({
      data: {
        deviceId: device.id,
        token: refreshToken,
        userAgent: 'Android App',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    })

    return NextResponse.json({
      success: true,
      apiKey,
      deviceId: device.id,
      accessToken,
      refreshToken,
    })
  } catch (error) {
    console.error('Pairing confirm error:', error)
    return NextResponse.json({ error: 'Failed to confirm pairing' }, { status: 500 })
  }
}
