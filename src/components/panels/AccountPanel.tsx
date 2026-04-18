'use client'

import PanelShell from './PanelShell'
import { User, Smartphone, Mail, Shield, LogOut } from 'lucide-react'

interface Props { onClose: () => void }

export default function AccountPanel({ onClose }: Props) {
  return (
    <PanelShell title="Account" icon={<User className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-blue-500 to-blue-600" onClose={onClose}>
      <div className="flex flex-col items-center py-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mb-3 shadow-lg shadow-blue-500/20">
          <User className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">John Doe</h3>
        <p className="text-xs text-gray-500">john.doe@email.com</p>

        <div className="w-full mt-5 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
            <User className="w-4 h-4 text-blue-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Profile</p>
              <p className="text-[10px] text-gray-500">Edit your personal information</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
            <Smartphone className="w-4 h-4 text-emerald-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Devices</p>
              <p className="text-[10px] text-gray-500">Manage connected devices</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
            <Shield className="w-4 h-4 text-amber-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Security</p>
              <p className="text-[10px] text-gray-500">Password and 2FA settings</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
            <Mail className="w-4 h-4 text-purple-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Notifications</p>
              <p className="text-[10px] text-gray-500">Email preferences</p>
            </div>
          </div>
        </div>

        <button className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold transition-colors">
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </PanelShell>
  )
}
