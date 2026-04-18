import { db } from '@/lib/db'
import { generateApiKey } from '@/lib/auth'

// ---------------------------------------------------------------------------
// Pairing session creation
// ---------------------------------------------------------------------------

export async function createPairingSession(): Promise<{
  sessionId: string
  token: string
  qrData: string
  expiresIn: number
}> {
  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

  const session = await db.pairingSession.create({
    data: { token, expiresAt },
  })

  return {
    sessionId: session.id,
    token: session.token,
    qrData: `droidcontrol://pair?token=${session.token}&session=${session.id}`,
    expiresIn: 300,
  }
}

// ---------------------------------------------------------------------------
// Check pairing status
// ---------------------------------------------------------------------------

export async function getPairingStatus(sessionId: string): Promise<{
  status: 'pending' | 'scanned' | 'confirmed' | 'expired' | 'rejected'
  deviceInfo?: { name: string; model: string; androidVersion: string }
}> {
  const session = await db.pairingSession.findUnique({
    where: { id: sessionId },
  })

  if (!session) return { status: 'expired' }

  // Check if session has expired
  if (session.expiresAt < new Date()) {
    // Update status to expired in DB
    await db.pairingSession.update({
      where: { id: sessionId },
      data: { status: 'expired' },
    })
    return { status: 'expired' }
  }

  const status = session.status as 'pending' | 'scanned' | 'confirmed' | 'expired' | 'rejected'

  const result: {
    status: 'pending' | 'scanned' | 'confirmed' | 'expired' | 'rejected'
    deviceInfo?: { name: string; model: string; androidVersion: string }
  } = { status }

  if (session.deviceName && session.deviceModel && session.androidVersion) {
    result.deviceInfo = {
      name: session.deviceName,
      model: session.deviceModel,
      androidVersion: session.androidVersion,
    }
  }

  return result
}

// ---------------------------------------------------------------------------
// Confirm pairing (from Android)
// ---------------------------------------------------------------------------

export async function confirmPairing(
  token: string,
  deviceInfo: {
    name: string
    model: string
    androidVersion: string
    fcmToken?: string
  }
): Promise<{ success: boolean; apiKey: string; deviceId: string }> {
  const session = await db.pairingSession.findUnique({
    where: { token },
  })

  if (!session) {
    return { success: false, apiKey: '', deviceId: '' }
  }

  // Check if session has expired
  if (session.expiresAt < new Date()) {
    await db.pairingSession.update({
      where: { id: session.id },
      data: { status: 'expired' },
    })
    return { success: false, apiKey: '', deviceId: '' }
  }

  // Check if session was already confirmed or rejected
  if (session.status === 'confirmed' || session.status === 'rejected') {
    return { success: false, apiKey: '', deviceId: '' }
  }

  // Generate API key for the device
  const apiKey = generateApiKey()

  // Create or update the device record
  const device = await db.device.create({
    data: {
      name: deviceInfo.name,
      model: deviceInfo.model,
      androidVer: deviceInfo.androidVersion,
      apiKey,
      fcmToken: deviceInfo.fcmToken ?? null,
    },
  })

  // Update the pairing session
  await db.pairingSession.update({
    where: { id: session.id },
    data: {
      status: 'confirmed',
      deviceName: deviceInfo.name,
      deviceModel: deviceInfo.model,
      androidVersion: deviceInfo.androidVersion,
      fcmToken: deviceInfo.fcmToken ?? null,
      deviceId: device.id,
    },
  })

  return { success: true, apiKey, deviceId: device.id }
}

// ---------------------------------------------------------------------------
// Reject pairing
// ---------------------------------------------------------------------------

export async function rejectPairing(token: string): Promise<{ success: boolean }> {
  const session = await db.pairingSession.findUnique({
    where: { token },
  })

  if (!session) return { success: false }

  // Can only reject pending or scanned sessions
  if (session.status !== 'pending' && session.status !== 'scanned') {
    return { success: false }
  }

  await db.pairingSession.update({
    where: { id: session.id },
    data: { status: 'rejected' },
  })

  return { success: true }
}

// ---------------------------------------------------------------------------
// Validate pairing token format
// ---------------------------------------------------------------------------

export function isValidPairingToken(token: string): boolean {
  // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(token)
}
