import { createServer } from 'http'
import { Server } from 'socket.io'

const PORT = 3003

const httpServer = createServer()
const io = new Server(httpServer, {
  path: '/',
  cors: { origin: '*', methods: ['GET', 'POST'] },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// ── Connected Devices Tracker ──
interface ConnectedClient {
  socketId: string
  type: 'device' | 'dashboard'
  deviceId: string
  connectedAt: Date
  deviceInfo?: Record<string, unknown>
}

const connectedClients = new Map<string, ConnectedClient>()

// ── Helper: Get online device IDs ──
function getOnlineDeviceIds(): string[] {
  const ids = new Set<string>()
  for (const [, client] of connectedClients) {
    if (client.type === 'device') ids.add(client.deviceId)
  }
  return Array.from(ids)
}

// ── Helper: Find client by socket ──
function findClientBySocket(socketId: string): ConnectedClient | undefined {
  for (const [, client] of connectedClients) {
    if (client.socketId === socketId) return client
  }
  return undefined
}

// ── Auth Middleware ──
io.use((socket, next) => {
  const type = socket.handshake.auth.type
  const deviceId = socket.handshake.auth.deviceId

  if (!type || !deviceId) {
    return next(new Error('type and deviceId are required'))
  }

  if (type !== 'device' && type !== 'dashboard') {
    return next(new Error('type must be "device" or "dashboard"'))
  }

  // For device: validate apiKey format
  if (type === 'device') {
    const apiKey = socket.handshake.auth.apiKey
    if (!apiKey || !String(apiKey).startsWith('dk_live_')) {
      return next(new Error('Invalid device API key'))
    }
  }

  // For dashboard: validate JWT token presence
  if (type === 'dashboard') {
    const token = socket.handshake.auth.token
    if (!token) {
      return next(new Error('Dashboard token is required'))
    }
    // In production, verify JWT here. For now, accept any non-empty token.
  }

  next()
})

io.on('connection', (socket) => {
  const { type, deviceId } = socket.handshake.auth
  console.log(`[${new Date().toISOString()}] ${type} connected: ${socket.id} (device: ${deviceId})`)

  // ── Device Connect ──
  if (type === 'device') {
    const clientKey = `${deviceId}:device`
    const deviceInfo = socket.handshake.auth.deviceInfo || {}

    // Join device room
    socket.join(`device:${deviceId}`)
    connectedClients.set(clientKey, {
      socketId: socket.id,
      type: 'device',
      deviceId,
      connectedAt: new Date(),
      deviceInfo,
    })

    // Notify dashboards that device is online
    io.to(`dashboard:${deviceId}`).emit('dashboard:device-status', {
      deviceId,
      status: 'online',
      lastSeen: new Date().toISOString(),
      ...deviceInfo,
    })

    // Confirm connection to device
    socket.emit('device:connected', {
      deviceId,
      serverTime: new Date().toISOString(),
    })

    console.log(`  ✅ Device online: ${deviceId} (${getOnlineDeviceIds().length} devices total)`)
  }

  // ── Dashboard Connect ──
  if (type === 'dashboard') {
    const clientKey = `${deviceId}:dashboard`

    // Join dashboard room
    socket.join(`dashboard:${deviceId}`)
    connectedClients.set(clientKey, {
      socketId: socket.id,
      type: 'dashboard',
      deviceId,
      connectedAt: new Date(),
    })

    // Send current device status
    const isDeviceOnline = connectedClients.has(`${deviceId}:device`)
    const deviceClient = connectedClients.get(`${deviceId}:device`)

    socket.emit('dashboard:device-status', {
      deviceId,
      status: isDeviceOnline ? 'online' : 'offline',
      ...(deviceClient?.deviceInfo || {}),
    })

    console.log(`  ✅ Dashboard connected for device: ${deviceId}`)
  }

  // ── Command Events ──
  socket.on('command:send', (data) => {
    console.log(`  📤 Command: ${data.type} → device:${data.deviceId}`)
    io.to(`device:${data.deviceId}`).emit('command:execute', {
      commandId: data.commandId,
      type: data.type,
      payload: data.payload,
      timestamp: new Date().toISOString(),
    })
  })

  socket.on('command:progress', (data) => {
    io.to(`dashboard:${data.deviceId}`).emit('command:progress', {
      commandId: data.commandId,
      deviceId: data.deviceId,
      progress: data.progress,
      message: data.message,
    })
  })

  socket.on('command:response', (data) => {
    console.log(`  📥 Command response: ${data.commandId} → ${data.status}`)
    io.to(`dashboard:${data.deviceId}`).emit('command:result', {
      commandId: data.commandId,
      deviceId: data.deviceId,
      status: data.status,
      response: data.response,
    })
  })

  // ── Message Events ──
  socket.on('message:new', (data) => {
    console.log(`  💬 New message from ${data.contactName || 'unknown'}`)
    io.to(`dashboard:${data.deviceId}`).emit('message:new', {
      ...data,
      timestamp: new Date().toISOString(),
    })
  })

  socket.on('message:send', (data) => {
    console.log(`  💬 Sending SMS to ${data.contactId}`)
    io.to(`device:${data.deviceId}`).emit('message:send', {
      ...data,
      timestamp: new Date().toISOString(),
    })
  })

  socket.on('message:sent', (data) => {
    io.to(`dashboard:${data.deviceId}`).emit('message:sent', data)
  })

  socket.on('message:delivered', (data) => {
    io.to(`dashboard:${data.deviceId}`).emit('message:delivered', data)
  })

  // ── Notification Events ──
  socket.on('notification:push', (data) => {
    console.log(`  🔔 Notification: ${data.title}`)
    io.to(`dashboard:${data.deviceId}`).emit('notification:push', {
      ...data,
      timestamp: new Date().toISOString(),
    })
  })

  socket.on('notification:dismiss', (data) => {
    io.to(`device:${data.deviceId}`).emit('notification:dismiss', data)
  })

  // ── File Transfer Events ──
  socket.on('file:upload:progress', (data) => {
    io.to(`dashboard:${data.deviceId}`).emit('file:upload:progress', data)
  })

  socket.on('file:download:progress', (data) => {
    io.to(`dashboard:${data.deviceId}`).emit('file:download:progress', data)
  })

  socket.on('file:transfer:complete', (data) => {
    console.log(`  📁 Transfer complete: ${data.fileName} (${data.direction})`)
    io.to(`dashboard:${data.deviceId}`).emit('file:transfer:complete', data)
  })

  // ── Device Heartbeat ──
  socket.on('device:heartbeat', (data) => {
    const clientKey = `${data.deviceId}:device`
    const existing = connectedClients.get(clientKey)
    if (existing) {
      existing.deviceInfo = { ...existing.deviceInfo, ...data }
    }
    // Relay to dashboards
    io.to(`dashboard:${data.deviceId}`).emit('dashboard:device-status', {
      deviceId: data.deviceId,
      status: 'online',
      lastSeen: new Date().toISOString(),
      battery: data.battery,
      networkType: data.networkType,
      ramUsed: data.ramUsed,
      storageUsed: data.storageUsed,
    })
  })

  // ── Pairing Status Update ──
  socket.on('pairing:status', (data) => {
    console.log(`  🔗 Pairing: ${data.sessionId} → ${data.status}`)
    // Broadcast to all connected dashboards (they might be waiting)
    io.emit('pairing:status', data)
  })

  // ── Disconnect ──
  socket.on('disconnect', (reason) => {
    const client = findClientBySocket(socket.id)
    if (client) {
      const clientKey = `${client.deviceId}:${client.type}`
      connectedClients.delete(clientKey)

      console.log(`[${new Date().toISOString()}] ${client.type} disconnected: ${socket.id} (${reason})`)

      // If device disconnected, notify dashboards
      if (client.type === 'device') {
        io.to(`dashboard:${client.deviceId}`).emit('dashboard:device-status', {
          deviceId: client.deviceId,
          status: 'offline',
          lastSeen: new Date().toISOString(),
        })
        console.log(`  ❌ Device offline: ${client.deviceId}`)
      }
    }
  })
})

// ── Health Check (must be registered before Socket.io attaches) ──
const originalListeners = httpServer.listeners('request').slice()
httpServer.removeAllListeners('request')
httpServer.on('request', (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: 'ok',
      uptime: process.uptime(),
      connectedDevices: getOnlineDeviceIds().length,
      totalClients: connectedClients.size,
      onlineDeviceIds: getOnlineDeviceIds(),
    }))
    return
  }
  // Forward to Socket.io's request handlers
  for (const listener of originalListeners) {
    ;(listener as any)(req, res)
  }
})

// ── Start Server ──
httpServer.listen(PORT, () => {
  console.log(`🚀 DroidControl WebSocket server running on port ${PORT}`)
  console.log(`   Socket.IO path: /`)
  console.log(`   CORS: *`)
})
