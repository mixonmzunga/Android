import { db } from '@/lib/db'

// ---------------------------------------------------------------------------
// Command types
// ---------------------------------------------------------------------------

export type CommandType =
  | 'screenshot'
  | 'ring'
  | 'lock'
  | 'wipe'
  | 'install'
  | 'uninstall'
  | 'clipboard_get'
  | 'clipboard_set'
  | 'open_url'
  | 'send_sms'
  | 'file_list'
  | 'file_download'
  | 'file_upload'
  | 'notification_list'
  | 'notification_dismiss'
  | 'reboot'

// Shape returned from the DB (payload is still a JSON string)
export interface DeviceCommand {
  id: string
  deviceId: string
  type: CommandType
  payload: string
  status: string
  response: string | null
  createdAt: Date
  updatedAt: Date
}

// ---------------------------------------------------------------------------
// Command payload validation rules
// ---------------------------------------------------------------------------

const COMMAND_VALIDATION: Record<CommandType, (payload: Record<string, unknown>) => { valid: boolean; error?: string }> = {
  screenshot: () => ({ valid: true }),
  ring: (p) => {
    if (p.duration !== undefined && (typeof p.duration !== 'number' || p.duration < 1 || p.duration > 300)) {
      return { valid: false, error: 'duration must be a number between 1 and 300 seconds' }
    }
    return { valid: true }
  },
  lock: (p) => {
    if (p.pin !== undefined && (typeof p.pin !== 'string' || !/^\d{4,6}$/.test(p.pin))) {
      return { valid: false, error: 'pin must be a 4-6 digit string' }
    }
    return { valid: true }
  },
  wipe: (p) => {
    if (p.confirm !== true) {
      return { valid: false, error: 'confirm must be true to execute wipe' }
    }
    return { valid: true }
  },
  install: (p) => {
    if (!p.packageUrl || typeof p.packageUrl !== 'string') {
      return { valid: false, error: 'packageUrl is required and must be a string' }
    }
    return { valid: true }
  },
  uninstall: (p) => {
    if (!p.packageId || typeof p.packageId !== 'string') {
      return { valid: false, error: 'packageId is required and must be a string' }
    }
    return { valid: true }
  },
  clipboard_get: () => ({ valid: true }),
  clipboard_set: (p) => {
    if (!p.text || typeof p.text !== 'string') {
      return { valid: false, error: 'text is required and must be a string' }
    }
    return { valid: true }
  },
  open_url: (p) => {
    if (!p.url || typeof p.url !== 'string') {
      return { valid: false, error: 'url is required and must be a string' }
    }
    try {
      new URL(p.url)
    } catch {
      return { valid: false, error: 'url must be a valid URL' }
    }
    return { valid: true }
  },
  send_sms: (p) => {
    if (!p.to || typeof p.to !== 'string') {
      return { valid: false, error: 'to is required and must be a string' }
    }
    if (!p.body || typeof p.body !== 'string') {
      return { valid: false, error: 'body is required and must be a string' }
    }
    return { valid: true }
  },
  file_list: (p) => {
    if (p.path !== undefined && typeof p.path !== 'string') {
      return { valid: false, error: 'path must be a string' }
    }
    return { valid: true }
  },
  file_download: (p) => {
    if (!p.path || typeof p.path !== 'string') {
      return { valid: false, error: 'path is required and must be a string' }
    }
    return { valid: true }
  },
  file_upload: (p) => {
    if (!p.path || typeof p.path !== 'string') {
      return { valid: false, error: 'path is required and must be a string' }
    }
    if (!p.data || typeof p.data !== 'string') {
      return { valid: false, error: 'data is required and must be a base64 string' }
    }
    return { valid: true }
  },
  notification_list: (p) => {
    if (p.limit !== undefined && (typeof p.limit !== 'number' || p.limit < 1)) {
      return { valid: false, error: 'limit must be a positive number' }
    }
    return { valid: true }
  },
  notification_dismiss: (p) => {
    if (!p.notificationId || typeof p.notificationId !== 'string') {
      return { valid: false, error: 'notificationId is required and must be a string' }
    }
    return { valid: true }
  },
  reboot: (p) => {
    if (p.confirm !== true) {
      return { valid: false, error: 'confirm must be true to execute reboot' }
    }
    return { valid: true }
  },
}

// ---------------------------------------------------------------------------
// Validate command payload
// ---------------------------------------------------------------------------

export function validateCommandPayload(
  type: CommandType,
  payload: Record<string, any>
): { valid: boolean; error?: string } {
  const validator = COMMAND_VALIDATION[type]
  if (!validator) return { valid: false, error: `Unknown command type: ${type}` }
  return validator(payload)
}

// ---------------------------------------------------------------------------
// Create a new command
// ---------------------------------------------------------------------------

export async function createCommand(
  deviceId: string,
  type: CommandType,
  payload: Record<string, any> = {}
): Promise<DeviceCommand> {
  const validation = validateCommandPayload(type, payload)
  if (!validation.valid) {
    throw new Error(`Invalid payload: ${validation.error}`)
  }

  const command = await db.deviceCommand.create({
    data: {
      deviceId,
      type,
      payload: JSON.stringify(payload),
      status: 'pending',
    },
  })

  return command as DeviceCommand
}

// ---------------------------------------------------------------------------
// Get pending commands for a device
// ---------------------------------------------------------------------------

export async function getPendingCommands(deviceId: string): Promise<DeviceCommand[]> {
  const commands = await db.deviceCommand.findMany({
    where: {
      deviceId,
      status: 'pending',
    },
    orderBy: { createdAt: 'asc' },
  })

  return commands as DeviceCommand[]
}

// ---------------------------------------------------------------------------
// Update command status
// ---------------------------------------------------------------------------

export async function updateCommandStatus(
  commandId: string,
  status: string,
  response?: string
): Promise<void> {
  await db.deviceCommand.update({
    where: { id: commandId },
    data: {
      status,
      response: response ?? null,
    },
  })
}
