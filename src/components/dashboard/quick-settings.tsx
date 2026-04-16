'use client'

import { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { motion } from 'framer-motion'

interface ToggleItem {
  id: string
  label: string
  description: string
  defaultOn: boolean
  icon: string
}

const toggleItems: ToggleItem[] = [
  {
    id: 'sync-files',
    label: 'Sync Files',
    description: 'Auto sync files between devices',
    defaultOn: true,
    icon: '📁',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Push notifications to desktop',
    defaultOn: true,
    icon: '🔔',
  },
  {
    id: 'auto-backup',
    label: 'Auto Backup',
    description: 'Backup photos & videos daily',
    defaultOn: false,
    icon: '☁️',
  },
]

export function QuickSettings() {
  const [states, setStates] = useState<Record<string, boolean>>(
    Object.fromEntries(toggleItems.map((item) => [item.id, item.defaultOn]))
  )

  const handleToggle = (id: string) => {
    setStates((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <motion.div
      whileHover={{ boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-5 transition-shadow"
    >
      <h3 className="font-semibold text-base text-gray-900">Quick Settings</h3>

      <div className="space-y-4">
        {toggleItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 p-2 -mx-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-lg shrink-0">{item.icon}</span>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-medium text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-400 truncate">{item.description}</p>
              </div>
            </div>
            <Switch
              checked={states[item.id]}
              onCheckedChange={() => handleToggle(item.id)}
            />
          </div>
        ))}
      </div>
    </motion.div>
  )
}
