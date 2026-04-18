import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const device = await db.device.findFirst()
    if (!device) return NextResponse.json({ name: 'Samsung Galaxy S24', model: 'SM-S921B', androidVer: '14', battery: 87, storageUsed: 64, storageTotal: 256, ramUsed: 3.2, ramTotal: 8, wifiEnabled: true, bluetoothOn: true, networkType: '5G', online: true })
    return NextResponse.json(device)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const device = await db.device.findFirst()
    if (!device) return NextResponse.json({ error: 'No device' }, { status: 404 })
    const updated = await db.device.update({ where: { id: device.id }, data: body })
    return NextResponse.json(updated)
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
