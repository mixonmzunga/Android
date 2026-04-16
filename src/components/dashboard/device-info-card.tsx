'use client'

import { Battery, HardDrive, Cpu, Smartphone } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { motion } from 'framer-motion'

interface ResourceItemProps {
  icon: React.ReactNode
  label: string
  value: string
  percentage: number
  barColor: string
}

function ResourceItem({ icon, label, value, percentage, barColor }: ResourceItemProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-400">{icon}</span>
          <span className="font-medium text-gray-700">{label}</span>
        </div>
        <span className="text-sm text-gray-500">{value}</span>
      </div>
      <div className="relative">
        <Progress
          value={percentage}
          className="h-2 bg-gray-100"
        />
        <div
          className={`absolute top-0 left-0 h-2 rounded-full ${barColor} transition-all duration-1000`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export function DeviceInfoCard() {
  return (
    <motion.div
      whileHover={{ boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-5 transition-shadow"
    >
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50">
          <Smartphone className="size-4 text-blue-500" />
        </div>
        <h3 className="font-semibold text-base text-gray-900">Device Info</h3>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-semibold text-gray-900">Samsung Galaxy S24</p>
        <p className="text-xs text-gray-400">Android 14</p>
      </div>

      <div className="space-y-4">
        <ResourceItem
          icon={<Battery className="size-4" />}
          label="Battery"
          value="78%"
          percentage={78}
          barColor="bg-emerald-500"
        />
        <ResourceItem
          icon={<HardDrive className="size-4" />}
          label="Storage"
          value="64.2 / 256 GB"
          percentage={25}
          barColor="bg-blue-500"
        />
        <ResourceItem
          icon={<Cpu className="size-4" />}
          label="RAM"
          value="4.2 / 12 GB"
          percentage={35}
          barColor="bg-violet-500"
        />
      </div>
    </motion.div>
  )
}
