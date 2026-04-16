'use client'

import { CheckCircle, Database, BatteryMedium, Cpu, Wifi } from 'lucide-react'
import { motion } from 'framer-motion'

const stats = [
  {
    icon: Database,
    label: 'Storage',
    value: '64.2 GB / 256 GB',
  },
  {
    icon: BatteryMedium,
    label: 'Battery',
    value: '78%',
  },
  {
    icon: Cpu,
    label: 'RAM',
    value: '4.2 GB / 12 GB',
  },
  {
    icon: Wifi,
    label: 'Connection',
    value: 'Wi-Fi \u2022 5G',
  },
]

export function HeroCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-6 text-white shadow-lg sm:p-8">
      {/* Animated decorative elements */}
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 size-32 rounded-full bg-white/5" />
      <div className="pointer-events-none absolute top-1/2 right-1/4 size-20 rounded-full bg-white/5" />

      {/* Subtle grid pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm">
              <CheckCircle className="w-6 h-6" />
            </div>
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Device Connected</h2>
            <p className="text-sm text-blue-100">Samsung Galaxy S24 &bull; Android 14</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
              className="rounded-xl bg-white/10 backdrop-blur-sm p-4 transition-colors hover:bg-white/15 cursor-default"
            >
              <stat.icon className="mb-2 size-5 text-blue-100" />
              <p className="text-xs font-medium uppercase tracking-wider text-blue-200">
                {stat.label}
              </p>
              <p className="mt-1 text-sm font-semibold">{stat.value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
