'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { motion } from 'framer-motion'

interface RecentInstall {
  name: string
  status: 'installed' | 'installing' | 'queued'
  progress?: number
}

const recentInstalls: RecentInstall[] = [
  { name: 'Telegram v10.8', status: 'installed' },
  { name: 'VLC Player v3.5', status: 'installing', progress: 65 },
  { name: 'Spotify v8.9', status: 'queued' },
]

function getStatusBadge(status: RecentInstall['status']) {
  switch (status) {
    case 'installed':
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-0 hover:bg-emerald-50 text-xs font-medium">
          Installed
        </Badge>
      )
    case 'installing':
      return (
        <Badge className="bg-blue-50 text-blue-700 border-0 hover:bg-blue-50 text-xs font-medium">
          Installing
        </Badge>
      )
    case 'queued':
      return (
        <Badge className="bg-amber-50 text-amber-700 border-0 hover:bg-amber-50 text-xs font-medium">
          Queued
        </Badge>
      )
  }
}

export function InstallAppCard() {
  return (
    <motion.div
      whileHover={{ boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-5 transition-shadow"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50">
            <Download className="size-4 text-teal-500" />
          </div>
          <h3 className="font-semibold text-base text-gray-900">Install App</h3>
        </div>
        <p className="text-xs text-gray-400">
          Install APK files remotely to your device
        </p>
      </div>

      <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white shadow-sm">
        <Download className="size-4" />
        Install APK
      </Button>

      <div className="space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Recent Installs
        </p>
        <div className="space-y-3">
          {recentInstalls.map((install) => (
            <div key={install.name} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700 truncate">{install.name}</p>
                {getStatusBadge(install.status)}
              </div>
              {install.status === 'installing' && install.progress !== undefined && (
                <div className="relative">
                  <Progress
                    value={install.progress}
                    className="h-1.5 bg-gray-100"
                  />
                  <div
                    className="absolute top-0 left-0 h-1.5 rounded-full bg-blue-500 transition-all duration-1000"
                    style={{ width: `${install.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
