'use client'

import PanelShell from './PanelShell'
import { Camera, RotateCw, ZoomIn, Circle, SwitchCamera } from 'lucide-react'

interface Props { onClose: () => void }

export default function CameraPanel({ onClose }: Props) {
  return (
    <PanelShell title="Camera" icon={<Camera className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-lime-500 to-lime-600" onClose={onClose}>
      <div className="flex flex-col items-center py-4">
        {/* Viewfinder */}
        <div className="w-full aspect-[4/3] rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center mb-4 relative overflow-hidden">
          <div className="absolute inset-4 border border-white/20 rounded-lg" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10" />
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/10" />
          <Circle className="w-16 h-16 text-white/30" />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mb-4">
          <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
            <SwitchCamera className="w-5 h-5 text-gray-600" />
          </button>
          <button className="w-14 h-14 rounded-full bg-white border-4 border-gray-300 hover:border-lime-400 flex items-center justify-center transition-colors shadow-lg">
            <div className="w-10 h-10 rounded-full bg-gray-100" />
          </button>
          <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
            <RotateCw className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><ZoomIn className="w-3.5 h-3.5" /> Zoom</span>
          <span>•</span>
          <span>Photo Mode</span>
          <span>•</span>
          <span>12MP</span>
        </div>
      </div>
    </PanelShell>
  )
}
