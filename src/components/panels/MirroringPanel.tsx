'use client'

import PanelShell from './PanelShell'
import { MonitorSmartphone, Power, RotateCw, Volume2, VolumeX, Lock, Camera } from 'lucide-react'

interface Props { onClose: () => void }

export default function MirroringPanel({ onClose }: Props) {
  return (
    <PanelShell title="Screen Mirroring" icon={<MonitorSmartphone className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-teal-500 to-teal-600" onClose={onClose}>
      <div className="flex flex-col items-center py-4">
        {/* Screen preview */}
        <div className="w-full max-w-sm aspect-[9/16] rounded-2xl bg-gradient-to-b from-teal-50 to-cyan-50 border-2 border-teal-200 flex items-center justify-center mb-4 relative overflow-hidden">
          <div className="absolute inset-0 flex flex-col">
            <div className="h-6 bg-teal-100/50 flex items-center justify-between px-3">
              <span className="text-[8px] text-teal-600">12:30</span>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-teal-300" />
                <div className="w-2 h-2 rounded-full bg-teal-300" />
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <MonitorSmartphone className="w-12 h-12 text-teal-300" />
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3 h-1 rounded-full bg-teal-200" />
        </div>

        <p className="text-sm font-medium text-gray-700 mb-1">Live Screen Mirroring</p>
        <p className="text-xs text-gray-500 mb-5">Tap actions to control your device remotely</p>

        <div className="grid grid-cols-4 gap-2.5 w-full">
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
            <Power className="w-4 h-4 text-red-500" />
            <span className="text-[9px] font-medium text-gray-600">Power</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
            <Lock className="w-4 h-4 text-blue-500" />
            <span className="text-[9px] font-medium text-gray-600">Lock</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
            <Volume2 className="w-4 h-4 text-green-500" />
            <span className="text-[9px] font-medium text-gray-600">Vol +</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
            <VolumeX className="w-4 h-4 text-orange-500" />
            <span className="text-[9px] font-medium text-gray-600">Vol -</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
            <RotateCw className="w-4 h-4 text-purple-500" />
            <span className="text-[9px] font-medium text-gray-600">Rotate</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors">
            <Camera className="w-4 h-4 text-pink-500" />
            <span className="text-[9px] font-medium text-gray-600">Capture</span>
          </button>
          <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-colors col-span-2">
            <MonitorSmartphone className="w-4 h-4 text-teal-600" />
            <span className="text-[9px] font-medium text-teal-700">Start Mirroring</span>
          </button>
        </div>
      </div>
    </PanelShell>
  )
}
