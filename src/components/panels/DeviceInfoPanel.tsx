'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Smartphone, Battery, HardDrive, Cpu, Wifi, Bluetooth, Signal } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface DeviceInfo {
  id: string
  name: string
  model: string
  androidVer: string
  battery: number
  storageUsed: number
  storageTotal: number
  ramUsed: number
  ramTotal: number
  wifiEnabled: boolean
  bluetoothOn: boolean
  networkType: string
  online: boolean
}

interface Props { onClose: () => void }

export default function DeviceInfoPanel({ onClose }: Props) {
  const [device, setDevice] = useState<DeviceInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/device')
      .then(r => r.json())
      .then(data => { setDevice(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <PanelShell title="Device Info" icon={<Smartphone className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-blue-500 to-blue-600" onClose={onClose}>
      <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
    </PanelShell>
  )

  if (!device) return (
    <PanelShell title="Device Info" icon={<Smartphone className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-blue-500 to-blue-600" onClose={onClose}>
      <div className="flex items-center justify-center py-12 text-gray-400 text-sm">No device connected</div>
    </PanelShell>
  )

  const storagePercent = Math.round((device.storageUsed / device.storageTotal) * 100)
  const ramPercent = Math.round((device.ramUsed / device.ramTotal) * 100)

  return (
    <PanelShell title="Device Info" icon={<Smartphone className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-blue-500 to-blue-600" onClose={onClose}>
      {/* Device Header */}
      <div className="flex items-center gap-4 mb-5 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Smartphone className="w-7 h-7 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">{device.name}</h3>
          <p className="text-xs text-gray-500">{device.model} • Android {device.androidVer}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[10px] font-semibold text-emerald-600">Online</span>
          </div>
        </div>
      </div>

      {/* Resource Bars */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-gray-700">Battery</span>
            </div>
            <span className="text-sm font-bold text-emerald-600">{device.battery}%</span>
          </div>
          <Progress value={device.battery} className="h-2" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Storage</span>
            </div>
            <span className="text-sm font-bold text-blue-600">{device.storageUsed}/{device.storageTotal} GB</span>
          </div>
          <Progress value={storagePercent} className="h-2" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-500" />
              <span className="text-sm font-medium text-gray-700">RAM</span>
            </div>
            <span className="text-sm font-bold text-violet-600">{device.ramUsed}/{device.ramTotal} GB</span>
          </div>
          <Progress value={ramPercent} className="h-2" />
        </div>
      </div>

      {/* Network Status */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 border border-gray-100">
          <Signal className="w-5 h-5 text-cyan-500" />
          <span className="text-[10px] font-bold text-gray-700">{device.networkType}</span>
          <span className="text-[9px] text-gray-400">Network</span>
        </div>
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 border border-gray-100">
          <Wifi className="w-5 h-5 text-blue-500" />
          <span className="text-[10px] font-bold text-gray-700">{device.wifiEnabled ? 'On' : 'Off'}</span>
          <span className="text-[9px] text-gray-400">Wi-Fi</span>
        </div>
        <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 border border-gray-100">
          <Bluetooth className="w-5 h-5 text-purple-500" />
          <span className="text-[10px] font-bold text-gray-700">{device.bluetoothOn ? 'On' : 'Off'}</span>
          <span className="text-[9px] text-gray-400">Bluetooth</span>
        </div>
      </div>
    </PanelShell>
  )
}
