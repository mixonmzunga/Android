'use client'

import PanelShell from './PanelShell'
import { Lock, Unlock, Eye, EyeOff, Shield, Smartphone, Key } from 'lucide-react'
import { useState } from 'react'

interface Props { onClose: () => void }

export default function ControlPanel({ onClose }: Props) {
  const [locked, setLocked] = useState(true)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <PanelShell title="Remote Control" icon={<Lock className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-fuchsia-500 to-fuchsia-600" onClose={onClose}>
      <div className="space-y-4">
        {/* Lock/Unlock */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
          <div className="flex items-center gap-3">
            {locked ? <Lock className="w-5 h-5 text-fuchsia-500" /> : <Unlock className="w-5 h-5 text-green-500" />}
            <div>
              <p className="text-sm font-medium text-gray-800">Device Lock</p>
              <p className="text-[10px] text-gray-500">{locked ? 'Device is currently locked' : 'Device is unlocked'}</p>
            </div>
          </div>
          <button
            onClick={() => setLocked(!locked)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${locked ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}
          >
            {locked ? 'Unlock' : 'Lock'}
          </button>
        </div>

        {/* Remote Actions */}
        <div>
          <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-100 transition-colors">
              <Smartphone className="w-4 h-4 text-blue-600" />
              <div className="text-left">
                <p className="text-xs font-medium text-blue-700">Screenshot</p>
                <p className="text-[9px] text-blue-500">Capture screen</p>
              </div>
            </button>
            <button className="flex items-center gap-2.5 p-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-100 transition-colors">
              <Key className="w-4 h-4 text-purple-600" />
              <div className="text-left">
                <p className="text-xs font-medium text-purple-700">Send Keys</p>
                <p className="text-[9px] text-purple-500">Input text</p>
              </div>
            </button>
            <button className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-100 transition-colors">
              <Eye className="w-4 h-4 text-amber-600" />
              <div className="text-left">
                <p className="text-xs font-medium text-amber-700">Clipboard</p>
                <p className="text-[9px] text-amber-500">View clipboard</p>
              </div>
            </button>
            <button className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 transition-colors">
              <Shield className="w-4 h-4 text-emerald-600" />
              <div className="text-left">
                <p className="text-xs font-medium text-emerald-700">Security</p>
                <p className="text-[9px] text-emerald-500">Scan device</p>
              </div>
            </button>
          </div>
        </div>

        {/* Remote Password */}
        <div>
          <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Remote Password</h3>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value="droid2024"
                readOnly
                className="w-full h-9 px-3 pr-9 rounded-lg border border-gray-200 text-xs text-gray-700 bg-gray-50"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5">Use this password to connect from another device</p>
        </div>
      </div>
    </PanelShell>
  )
}
