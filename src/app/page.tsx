'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Smartphone, Search, Settings, Power, Bell, Wifi, Globe,
  Phone, MessageSquare, FileText, Image, Video, Music,
  Camera, Users, MapPin, Radio, Compass, MonitorSmartphone,
  Grid3X3, PlusCircle, HelpCircle, User, Lock,
  Upload, Folder, ChevronDown, X, HardDrive, CloudUpload
} from 'lucide-react'

// ---- Types ----
interface AppItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  badge?: number
}

// ---- Data ----
const appGrid: AppItem[][] = [
  [
    { id: 'ringtones', label: 'Ringtones', icon: Radio, color: 'from-orange-400 to-orange-500' },
    { id: 'find-phone', label: 'Find Phone', icon: MapPin, color: 'from-emerald-400 to-emerald-500' },
    { id: 'messages', label: 'Messages', icon: MessageSquare, color: 'from-blue-400 to-blue-500', badge: 5 },
    { id: 'call-logs', label: 'Call Logs', icon: Phone, color: 'from-cyan-400 to-cyan-500', badge: 2 },
    { id: 'discovery', label: 'Discovery', icon: Compass, color: 'from-purple-400 to-purple-500' },
  ],
  [
    { id: 'mirroring', label: 'Mirroring', icon: MonitorSmartphone, color: 'from-teal-400 to-teal-500' },
    { id: 'videos', label: 'Videos', icon: Video, color: 'from-red-400 to-red-500' },
    { id: 'files', label: 'Files', icon: Folder, color: 'from-amber-400 to-amber-500' },
    { id: 'frequent', label: 'Frequent', icon: HardDrive, color: 'from-indigo-400 to-indigo-500' },
    { id: 'add', label: 'Add', icon: PlusCircle, color: 'from-gray-400 to-gray-500' },
  ],
  [
    { id: 'contacts', label: 'Contacts', icon: Users, color: 'from-sky-400 to-sky-500' },
    { id: 'music', label: 'Music', icon: Music, color: 'from-pink-400 to-pink-500' },
    { id: 'camera', label: 'Camera', icon: Camera, color: 'from-lime-400 to-lime-500' },
    { id: 'help', label: 'Help', icon: HelpCircle, color: 'from-yellow-400 to-yellow-500' },
  ],
  [
    { id: 'apps', label: 'Apps', icon: Grid3X3, color: 'from-violet-400 to-violet-500' },
    { id: 'photos', label: 'Photos', icon: Image, color: 'from-rose-400 to-rose-500' },
    { id: 'control', label: 'Control', icon: Lock, color: 'from-fuchsia-400 to-fuchsia-500' },
    { id: 'account', label: 'Account', icon: User, color: 'from-blue-400 to-blue-500' },
  ],
]

export default function Home() {
  const [toolOpen, setToolOpen] = useState(false)
  const [selectedApp, setSelectedApp] = useState<string | null>(null)

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Background - Ocean teal wallpaper */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/android-bg.png')" }}
      />
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/10" />

      {/* Top Navigation Bar */}
      <header className="relative z-20 h-12 bg-gray-900/70 backdrop-blur-md flex items-center justify-between px-4 border-b border-white/5">
        {/* Left: Logo */}
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500">
            <Smartphone className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-wide">DroidControl</span>
        </div>

        {/* Center: Search */}
        <div className="hidden sm:flex items-center relative max-w-sm flex-1 mx-8">
          <Search className="absolute left-3 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search files, apps, messages..."
            className="w-full h-8 pl-9 pr-4 rounded-full bg-white/10 border border-white/10 text-xs text-white placeholder:text-gray-400 focus:outline-none focus:bg-white/15 focus:border-white/20 transition-all"
          />
        </div>

        {/* Right: System Icons */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/20">
            <Wifi className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] font-medium text-emerald-400">Connected</span>
          </div>
          <button className="relative p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <Bell className="w-4 h-4 text-gray-300" />
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-3.5 h-3.5 text-[8px] font-bold text-white bg-red-500 rounded-full">
              3
            </span>
          </button>
          <button className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <Settings className="w-4 h-4 text-gray-300" />
          </button>
          <button className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <Power className="w-4 h-4 text-gray-300" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="relative z-10 flex h-[calc(100vh-48px)]">
        {/* App Grid (Center) */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-2xl space-y-8">
            {appGrid.map((row, rowIdx) => (
              <motion.div
                key={rowIdx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + rowIdx * 0.1, duration: 0.4 }}
                className="flex justify-center gap-6 sm:gap-8 lg:gap-12"
              >
                {row.map((app) => (
                  <AppIcon
                    key={app.id}
                    app={app}
                    isSelected={selectedApp === app.id}
                    onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                  />
                ))}
              </motion.div>
            ))}

            {/* Dock bar */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="flex justify-center pt-4"
            >
              <div className="flex items-center gap-6 sm:gap-8 lg:gap-12 px-8 py-4 rounded-2xl bg-gray-900/40 backdrop-blur-md border border-white/10">
                <DockIcon icon={Phone} label="Phone" color="from-green-400 to-green-500" />
                <DockIcon icon={MessageSquare} label="Messages" color="from-blue-400 to-blue-500" badge={5} />
                <DockIcon icon={Camera} label="Camera" color="from-gray-400 to-gray-500" />
                <DockIcon icon={Grid3X3} label="Apps" color="from-purple-400 to-purple-500" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Toolbox Toggle Button (always visible) */}
        <button
          onClick={() => setToolOpen(!toolOpen)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-30 bg-gray-900/70 backdrop-blur-md text-white px-1.5 py-6 rounded-l-lg hover:bg-gray-800/80 transition-colors border border-r-0 border-white/10"
          aria-label="Toggle Toolbox"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${toolOpen ? 'rotate-90' : '-rotate-90'}`} />
        </button>

        {/* Right Panel: Toolbox */}
        <AnimatePresence>
          {toolOpen && (
            <motion.div
              initial={{ x: 320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 320, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-72 shrink-0 bg-gray-900/80 backdrop-blur-xl border-l border-white/10 flex flex-col overflow-hidden"
            >
              {/* Toolbox Header */}
              <div className="px-4 py-3 bg-blue-500/80 flex items-center justify-between">
                <span className="text-white font-semibold text-sm">Toolbox</span>
                <button onClick={() => setToolOpen(false)} className="p-1 rounded hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Tool shortcuts */}
              <div className="px-4 py-3 border-b border-white/10">
                <div className="flex items-center justify-around">
                  <ToolIcon icon={Smartphone} label="Summary" />
                  <ToolIcon icon={FileText} label="Files" />
                  <ToolIcon icon={Globe} label="URL" />
                  <ToolIcon icon={CloudUpload} label="Upload" />
                </div>
              </div>

              {/* Upload destination */}
              <div className="px-4 py-3 border-b border-white/10">
                <p className="text-gray-400 text-[10px] font-medium uppercase tracking-wider mb-2">Upload Destination</p>
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2 border border-white/10">
                  <Folder className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-gray-300 text-xs">/sdcard/droidcontrol/upload</span>
                </div>
              </div>

              {/* Drag & Drop area */}
              <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
                <div className="w-20 h-20 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center mb-4 hover:border-blue-400/50 hover:bg-blue-400/5 transition-colors cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-400 text-xs text-center mb-1">Drag & Drop files here</p>
                <p className="text-gray-500 text-[10px] text-center">or click to browse</p>
                <button className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-2">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Files
                </button>
              </div>

              {/* Device Status */}
              <div className="px-4 py-3 bg-gray-900/60 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-emerald-400 text-[10px] font-medium">Samsung Galaxy S24 • Online</span>
                </div>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
                  <span>🔋 78%</span>
                  <span>💾 64.2/256 GB</span>
                  <span>📡 5G</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* App Detail Overlay */}
      <AnimatePresence>
        {selectedApp && (() => {
          const app = appGrid.flat().find(a => a.id === selectedApp)
          if (!app) return null
          const Icon = app.icon
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center"
              onClick={() => setSelectedApp(null)}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="bg-gray-900/90 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl max-w-sm w-full mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center shadow-lg mb-4`}>
                    <Icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-white text-lg font-semibold mb-1">{app.label}</h3>
                  <p className="text-gray-400 text-xs mb-6">Manage your {app.label.toLowerCase()} remotely</p>
                  <div className="flex gap-3 w-full">
                    <button
                      onClick={() => setSelectedApp(null)}
                      className="flex-1 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white text-sm rounded-xl transition-colors"
                    >
                      Close
                    </button>
                    <button className="flex-1 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-xl transition-colors font-medium">
                      Open
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )
        })()}
      </AnimatePresence>
    </div>
  )
}

// ---- Sub-Components ----

function AppIcon({ app, isSelected, onClick }: { app: AppItem; isSelected: boolean; onClick: () => void }) {
  const Icon = app.icon

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="flex flex-col items-center gap-2 group"
    >
      <div className="relative">
        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center shadow-lg transition-shadow group-hover:shadow-xl group-hover:shadow-black/20`}>
          <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
        </div>
        {app.badge && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9px] font-bold text-white bg-red-500 rounded-full ring-2 ring-gray-900/50">
            {app.badge}
          </span>
        )}
        {isSelected && (
          <motion.div
            layoutId="app-selected"
            className="absolute -inset-1 rounded-2xl border-2 border-white/50"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
      </div>
      <span className="text-[11px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
        {app.label}
      </span>
    </motion.button>
  )
}

function DockIcon({ icon: Icon, label, color, badge }: { icon: React.ComponentType<{ className?: string }>; label: string; color: string; badge?: number }) {
  return (
    <motion.button
      whileHover={{ scale: 1.1, y: -4 }}
      whileTap={{ scale: 0.95 }}
      className="flex flex-col items-center gap-1.5 group"
    >
      <div className="relative">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md transition-shadow group-hover:shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {badge && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[16px] h-[16px] px-0.5 text-[8px] font-bold text-white bg-red-500 rounded-full ring-2 ring-gray-900/50">
            {badge}
          </span>
        )}
      </div>
      <span className="text-[10px] font-medium text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
        {label}
      </span>
    </motion.button>
  )
}

function ToolIcon({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <button className="flex flex-col items-center gap-1.5 p-2 rounded-lg hover:bg-white/10 transition-colors">
      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <span className="text-[9px] text-gray-400 font-medium">{label}</span>
    </button>
  )
}
