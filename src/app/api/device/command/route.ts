import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { validateCommandPayload, isDangerousCommand, type CommandType } from '@/lib/auth'

// POST /api/device/command — Send command to device
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { deviceId, type, payload } = body

    if (!deviceId || !type) {
      return NextResponse.json({ error: 'deviceId and type are required' }, { status: 400 })
    }

    // Verify device exists
    const device = await db.device.findUnique({ where: { id: deviceId } })
    if (!device) {
      return NextResponse.json({ error: 'Device not found' }, { status: 404 })
    }

    // Validate command payload
    const validation = validateCommandPayload(type as CommandType, payload || {})
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    // Warn for dangerous commands
    const command = await db.deviceCommand.create({
      data: {
        deviceId,
        type,
        payload: JSON.stringify(payload || {}),
        status: 'pending',
      },
    })

    return NextResponse.json({
      commandId: command.id,
      status: command.status,
      isDangerous: isDangerousCommand(type),
      createdAt: command.createdAt,
    }, { status: 201 })
  } catch (error) {
    console.error('Command create error:', error)
    return NextResponse.json({ error: 'Failed to create command' }, { status: 500 })
  }
}

// GET /api/device/command?deviceId=xxx — Get pending commands for device
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const deviceId = searchParams.get('deviceId')

  if (!deviceId) {
    return NextResponse.json({ error: 'deviceId is required' }, { status: 400 })
  }

  try {
    // Get pending commands and mark as sent
    const commands = await db.deviceCommand.findMany({
      where: { deviceId, status: 'pending' },
      orderBy: { createdAt: 'asc' },
    })

    if (commands.length > 0) {
      await db.deviceCommand.updateMany({
        where: { id: { in: commands.map(c => c.id) } },
        data: { status: 'sent' },
      })
    }

    return NextResponse.json({
      commands: commands.map(c => ({
        id: c.id,
        type: c.type,
        payload: c.payload,
        createdAt: c.createdAt,
      })),
    })
  } catch (error) {
    console.error('Command GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch commands' }, { status: 500 })
  }
}

// PUT /api/device/command — Update command with response
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { commandId, status, response } = body

    if (!commandId || !status) {
      return NextResponse.json({ error: 'commandId and status are required' }, { status: 400 })
    }

    const command = await db.deviceCommand.update({
      where: { id: commandId },
      data: {
        status,
        response: response || null,
        completedAt: ['completed', 'failed', 'timeout'].includes(status) ? new Date() : undefined,
      },
    })

    return NextResponse.json({ success: true, command })
  } catch (error) {
    console.error('Command PUT error:', error)
    return NextResponse.json({ error: 'Failed to update command' }, { status: 500 })
  }
}
