'use client'

import PanelShell from './PanelShell'
import { MapPin, Navigation, Volume2, Vibrate } from 'lucide-react'

interface Props { onClose: () => void }

export default function FindPhonePanel({ onClose }: Props) {
  return (
    <PanelShell title="Find Phone" icon={<MapPin className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-emerald-500 to-emerald-600" onClose={onClose}>
      <div className="flex flex-col items-center py-6">
        {/* Map placeholder */}
        <div className="w-full h-48 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 flex items-center justify-center mb-4 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-6 w-20 h-0.5 bg-emerald-600" />
            <div className="absolute top-10 left-10 w-32 h-0.5 bg-emerald-600" />
            <div className="absolute top-16 left-2 w-24 h-0.5 bg-emerald-600" />
            <div className="absolute top-8 right-8 w-16 h-0.5 bg-emerald-600" />
            <div className="absolute bottom-10 left-8 w-28 h-0.5 bg-emerald-600" />
            <div className="absolute top-4 left-1/3 w-0.5 h-20 bg-emerald-600" />
            <div className="absolute top-8 left-2/3 w-0.5 h-16 bg-emerald-600" />
          </div>
          <div className="relative flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Navigation className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -inset-4 rounded-full border-2 border-emerald-300 animate-ping opacity-50" />
          </div>
        </div>

        <h3 className="text-lg font-bold text-gray-800 mb-1">Samsung Galaxy S24</h3>
        <p className="text-xs text-gray-500 mb-6">Last seen: 2 minutes ago</p>

        <div className="grid grid-cols-3 gap-3 w-full">
          <button className="flex flex-col items-center gap-2 p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 transition-colors">
            <Volume2 className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-700">Ring</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-100 transition-colors">
            <Vibrate className="w-5 h-5 text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">Vibrate</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-100 transition-colors">
            <MapPin className="w-5 h-5 text-amber-600" />
            <span className="text-xs font-semibold text-amber-700">Locate</span>
          </button>
        </div>
      </div>
    </PanelShell>
  )
}
