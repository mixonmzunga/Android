'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar, type NavItemKey } from '@/components/dashboard/sidebar'
import { HeroCard } from '@/components/dashboard/hero-card'
import { FileUpload } from '@/components/dashboard/file-upload'
import { RecentFiles } from '@/components/dashboard/recent-files'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { DeviceInfoCard } from '@/components/dashboard/device-info-card'
import { QuickSettings } from '@/components/dashboard/quick-settings'
import { InstallAppCard } from '@/components/dashboard/install-app-card'
import { Menu, Search, Bell } from 'lucide-react'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

export default function Home() {
  const [activeItem, setActiveItem] = useState<NavItemKey>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-gray-50/80 overflow-hidden">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar - hidden on mobile by default */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 lg:relative lg:z-auto
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <Sidebar activeItem={activeItem} onItemClick={(key) => {
          setActiveItem(key)
          setSidebarOpen(false)
        }} />
      </div>

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 shrink-0">
          {/* Mobile menu toggle */}
          <button
            className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors active:scale-95"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>

          {/* Search */}
          <div className="relative flex-1 max-w-xl ml-2 lg:ml-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search files, apps, messages..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-gray-100 border-0 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white transition-all"
            />
          </div>

          {/* Right section */}
          <div className="flex items-center gap-3 lg:gap-5 ml-4">
            {/* Device Status */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs font-semibold text-emerald-700">Online</span>
            </div>

            {/* Notification Bell */}
            <button
              className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors active:scale-95"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-gray-500" />
              <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 text-[10px] font-bold text-white bg-red-500 rounded-full ring-2 ring-white">
                3
              </span>
            </button>

            {/* User Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center cursor-pointer ring-2 ring-gray-100 hover:ring-blue-200 hover:shadow-md transition-all active:scale-95">
              <span className="text-sm font-semibold text-white">JD</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-6">
            {/* Page header */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-6"
            >
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">
                Overview of your connected Android device
              </p>
            </motion.div>

            {/* Main layout: content + right panel */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col xl:flex-row gap-6"
            >
              {/* Left: Main content */}
              <div className="flex-1 min-w-0 space-y-6">
                <motion.div variants={itemVariants}>
                  <HeroCard />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <QuickActions />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <FileUpload />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <RecentFiles />
                </motion.div>
              </div>

              {/* Right: Side panel */}
              <div className="w-full xl:w-80 shrink-0 space-y-6">
                <motion.div variants={itemVariants}>
                  <DeviceInfoCard />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <QuickSettings />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <InstallAppCard />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}
