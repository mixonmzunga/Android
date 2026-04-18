import { SignJWT, jwtVerify } from 'jose'
import { db } from './db'

// ── Configuration ──
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'droidcontrol-dev-secret-change-in-production-2024'
)
const JWT_ACCESS_EXPIRY = '15m'
const JWT_REFRESH_EXPIRY = '30d'

// ── JWT Token Generation ──

export async function generateAccessToken(deviceId: string): Promise<string> {
  return new SignJWT({ deviceId, type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_ACCESS_EXPIRY)
    .sign(JWT_SECRET)
}

export async function generateRefreshToken(deviceId: string): Promise<string> {
  return new SignJWT({ deviceId, type: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_REFRESH_EXPIRY)
    .sign(JWT_SECRET)
}

// ── JWT Token Verification ──

export async function verifyAccessToken(token: string): Promise<{ deviceId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    if (payload.type !== 'access' || typeof payload.deviceId !== 'string') return null
    return { deviceId: payload.deviceId }
  } catch {
    return null
  }
}

export async function verifyRefreshToken(token: string): Promise<{ deviceId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    if (payload.type !== 'refresh' || typeof payload.deviceId !== 'string') return null
    return { deviceId: payload.deviceId }
  } catch {
    return null
  }
}

// ── API Key Generation (for Android devices) ──

export function generateApiKey(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return `dk_live_${Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')}`
}

export function validateApiKeyFormat(apiKey: string): boolean {
  return /^dk_live_[a-f0-9]{64}$/.test(apiKey)
}

// ── Device Authorization ──

export async function authorizeDevice(apiKey: string, deviceId: string): Promise<boolean> {
  if (!validateApiKeyFormat(apiKey)) return false
  const device = await db.device.findFirst({ where: { id: deviceId, apiKey } })
  return !!device
}

export async function getDeviceByApiKey(apiKey: string): Promise<{ id: string; name: string; model: string } | null> {
  if (!validateApiKeyFormat(apiKey)) return null
  const device = await db.device.findFirst({ where: { apiKey } })
  return device ? { id: device.id, name: device.name, model: device.model } : null
}

// ── Web Session Authorization ──

export async function authorizeWebSession(token: string): Promise<{ deviceId: string } | null> {
  const session = await db.webSession.findFirst({
    where: { token, expiresAt: { gt: new Date() } },
  })
  if (!session) return null
  return { deviceId: session.deviceId }
}

// ── Request Auth Extraction ──

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null
  return auth.slice(7)
}

export function extractApiKey(request: Request): string | null {
  const header = request.headers.get('X-Device-API-Key')
  if (header) return header
  const url = new URL(request.url)
  return url.searchParams.get('apiKey')
}

// ── Full Auth Check for API Routes ──

export async function authenticateRequest(request: Request): Promise<{
  authorized: boolean
  deviceId: string | null
  authType: 'jwt' | 'apikey' | 'session' | null
}> {
  // Try JWT Bearer token first
  const bearerToken = extractBearerToken(request)
  if (bearerToken) {
    const payload = await verifyAccessToken(bearerToken)
    if (payload) return { authorized: true, deviceId: payload.deviceId, authType: 'jwt' }
  }

  // Try API key
  const apiKey = extractApiKey(request)
  if (apiKey) {
    const device = await getDeviceByApiKey(apiKey)
    if (device) return { authorized: true, deviceId: device.id, authType: 'apikey' }
  }

  // Try web session token
  const sessionToken = request.headers.get('X-Session-Token')
  if (sessionToken) {
    const session = await authorizeWebSession(sessionToken)
    if (session) return { authorized: true, deviceId: session.deviceId, authType: 'session' }
  }

  return { authorized: false, deviceId: null, authType: null }
}

// ── Rate Limiting (in-memory) ──

interface RateLimitEntry {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  return function checkRateLimit(key: string): { allowed: boolean; remaining: number; resetAt: number } {
    const now = Date.now()
    const entry = rateLimitStore.get(key)

    // Clean up expired entries periodically
    if (rateLimitStore.size > 10000) {
      for (const [k, v] of rateLimitStore) {
        if (v.resetAt < now) rateLimitStore.delete(k)
      }
    }

    if (!entry || entry.resetAt < now) {
      const resetAt = now + options.windowMs
      rateLimitStore.set(key, { count: 1, resetAt })
      return { allowed: true, remaining: options.maxRequests - 1, resetAt }
    }

    if (entry.count >= options.maxRequests) {
      return { allowed: false, remaining: 0, resetAt: entry.resetAt }
    }

    entry.count++
    return { allowed: true, remaining: options.maxRequests - entry.count, resetAt: entry.resetAt }
  }
}

// ── Pairing Token Generation ──

export function generatePairingToken(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

// ── Command Types ──

export type CommandType =
  'screenshot' | 'ring' | 'lock' | 'wipe' | 'install' | 'uninstall' |
  'clipboard_get' | 'clipboard_set' | 'open_url' | 'send_sms' |
  'file_list' | 'file_download' | 'file_upload' |
  'notification_list' | 'notification_dismiss' | 'reboot'

const DANGEROUS_COMMANDS: CommandType[] = ['wipe', 'lock', 'uninstall', 'reboot']

export function isDangerousCommand(type: string): boolean {
  return DANGEROUS_COMMANDS.includes(type as CommandType)
}

export function validateCommandPayload(type: CommandType, payload: Record<string, unknown>): { valid: boolean; error?: string } {
  switch (type) {
    case 'screenshot':
    case 'clipboard_get':
    case 'notification_list':
    case 'reboot':
      return { valid: true }
    case 'ring':
      return { valid: true } // optional duration/volume
    case 'lock':
      return { valid: true } // optional pin
    case 'wipe':
      if (!payload.confirm) return { valid: false, error: 'wipe requires confirm: true' }
      return { valid: true }
    case 'install':
      if (!payload.packageName || !payload.apkUrl) return { valid: false, error: 'install requires packageName and apkUrl' }
      return { valid: true }
    case 'uninstall':
      if (!payload.packageName) return { valid: false, error: 'uninstall requires packageName' }
      return { valid: true }
    case 'clipboard_set':
      if (!payload.text) return { valid: false, error: 'clipboard_set requires text' }
      return { valid: true }
    case 'open_url':
      if (!payload.url) return { valid: false, error: 'open_url requires url' }
      return { valid: true }
    case 'send_sms':
      if (!payload.phone || !payload.text) return { valid: false, error: 'send_sms requires phone and text' }
      return { valid: true }
    case 'file_list':
      if (!payload.path) return { valid: false, error: 'file_list requires path' }
      return { valid: true }
    case 'file_download':
    case 'file_upload':
      if (!payload.path) return { valid: false, error: `${type} requires path` }
      return { valid: true }
    case 'notification_dismiss':
      if (!payload.notificationId) return { valid: false, error: 'notification_dismiss requires notificationId' }
      return { valid: true }
    default:
      return { valid: false, error: `Unknown command type: ${type}` }
  }
}
