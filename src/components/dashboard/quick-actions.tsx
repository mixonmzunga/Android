'use client'

import { Send, Camera, MonitorSmartphone, Bell } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface QuickAction {
  label: string
  icon: LucideIcon
  iconColor: string
  iconBg: string
  hoverBg: string
}

const actions: QuickAction[] = [
  {
    label: 'Send File',
    icon: Send,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100',
    hoverBg: 'group-hover:bg-blue-200',
  },
  {
    label: 'Open Camera',
    icon: Camera,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-100',
    hoverBg: 'group-hover:bg-purple-200',
  },
  {
    label: 'Mirror Screen',
    icon: MonitorSmartphone,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-100',
    hoverBg: 'group-hover:bg-teal-200',
  },
  {
    label: 'Notifications',
    icon: Bell,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-100',
    hoverBg: 'group-hover:bg-orange-200',
  },
]

export function QuickActions() {
  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h3>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {actions.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.3 }}
            whileHover={{ y: -3, boxShadow: '0 6px 16px rgba(0,0,0,0.08)' }}
            whileTap={{ scale: 0.97 }}
            className="group flex flex-col items-center gap-3 rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-colors hover:border-gray-200"
          >
            <div
              className={`flex size-12 items-center justify-center rounded-full ${action.iconBg} ${action.iconColor} transition-all duration-200 group-hover:scale-110`}
            >
              <action.icon className="size-5" />
            </div>
            <span className="text-sm font-medium text-gray-700">{action.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
