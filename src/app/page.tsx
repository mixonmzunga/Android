'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Smartphone, Search, Settings, Power, Bell, Wifi, Globe,
  Phone, MessageSquare, FileText, Image, Video, Music,
  Camera, Users, MapPin, Radio, Compass, MonitorSmartphone,
  Grid3X3, PlusCircle, HelpCircle, User, Lock,
  Upload, Folder, ChevronDown, X, HardDrive, CloudUpload,
  Battery, Signal, Volume2, Bluetooth
} from 'lucide-react'

// ---- Types ----
interface AppItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  badge?: number
}

// ---- Data: 4 rows x 5 columns uniform grid ----
const appGrid: AppItem[][] = [
  [
    { id: 'messages', label: 'Messages', icon: MessageSquare, color: 'from-blue-400 to-blue-600', badge: 5 },
    { id: 'call-logs', label: 'Call Logs', icon: Phone, color: 'from-cyan-400 to-cyan-600', badge: 2 },
    { id: 'contacts', label: 'Contacts', icon: Users, color: 'from-sky-400 to-sky-600' },
    { id: 'photos', label: 'Photos', icon: Image, color: 'from-rose-400 to-rose-600' },
    { id: 'videos', label: 'Videos', icon: Video, color: 'from-red-400 to-red-600' },
  ],
  [
    { id: 'music', label: 'Music', icon: Music, color: 'from-pink-400 to-pink-600' },
    { id: 'files', label: 'Files', icon: Folder, color: 'from-amber-400 to-amber-600' },
    { id: 'apps', label: 'Apps', icon: Grid3X3, color: 'from-violet-400 to-violet-600' },
    { id: 'ringtones', label: 'Ringtones', icon: Radio, color: 'from-orange-400 to-orange-600' },
    { id: 'camera', label: 'Camera', icon: Camera, color: 'from-lime-500 to-lime-600' },
  ],
  [
    { id: 'mirroring', label: 'Mirroring', icon: MonitorSmartphone, color: 'from-teal-400 to-teal-600' },
    { id: 'find-phone', label: 'Find Phone', icon: MapPin, color: 'from-emerald-400 to-emerald-600' },
    { id: 'control', label: 'Control', icon: Lock, color: 'from-fuchsia-400 to-fuchsia-600' },
    { id: 'discovery', label: 'Discovery', icon: Compass, color: 'from-purple-400 to-purple-600' },
    { id: 'help', label: 'Help', icon: HelpCircle, color: 'from-yellow-400 to-yellow-500' },
  ],
  [
    { id: 'frequent', label: 'Frequent', icon: HardDrive, color: 'from-indigo-400 to-indigo-600' },
    { id: 'account', label: 'Account', icon: User, color: 'from-blue-400 to-blue-600' },
    { id: 'add', label: 'Add', icon: PlusCircle, color: 'from-slate-400 to-slate-500' },
  ],
]

const dockApps: AppItem[] = [
  { id: 'phone', label: 'Phone', icon: Phone, color: 'from-green-400 to-green-600' },
  { id: 'dock-messages', label: 'Messages', icon: MessageSquare, color: 'from-blue-400 to-blue-600', badge: 5 },
  { id: 'dock-camera', label: 'Camera', icon: Camera, color: 'from-slate-500 to-slate-600' },
  { id: 'dock-browser', label: 'Browser', icon: Globe, color: 'from-orange-400 to-orange-600' },
  { id: 'dock-apps', label: 'Apps', icon: Grid3X3, color: 'from-purple-400 to-purple-600' },
]

export default function Home() {
  const [toolOpen, setToolOpen] = useState(false)
  const [selectedApp, setSelectedApp] = useState<string | null>(null)

  // Time display — only computed on client to avoid hydration mismatch
  const [timeStr, setTimeStr] = useState('')
  const [dateStr, setDateStr] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      setDateStr(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }))
    }
    updateTime()
    const interval = setInterval(updateTime, 30_000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      {/* Background wallpaper */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50"
        style={{ backgroundImage: "url('/android-bg.jpg')", filter: 'blur(3px)', transform: 'scale(1.05)' }}
      />
      {/* Dark overlay for depth */}
      <div className="absolute inset-0 bg-black/30" />

      {/* ── Android Status Bar ── */}
      <div className="relative z-20 h-8 bg-black/40 backdrop-blur-sm flex items-center justify-between px-4 text-white text-[11px]">
        <div className="flex items-center gap-3">
          <span className="font-semibold">{timeStr || '--:--'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Bluetooth className="w-3 h-3 opacity-60" />
          <Wifi className="w-3 h-3" />
          <Signal className="w-3 h-3" />
          <div className="flex items-center gap-0.5 ml-1">
            <span className="text-[10px] opacity-80">78%</span>
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* ── Web Top Bar (Search + Controls) ── */}
      <header className="relative z-20 h-11 bg-gray-900/60 backdrop-blur-md flex items-center justify-between px-4 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500 shadow-sm shadow-blue-500/30">
            <Smartphone className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-wide hidden sm:inline">DroidControl</span>
        </div>

        <div className="flex items-center relative max-w-xs flex-1 mx-4 sm:mx-6">
          <Search className="absolute left-3 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search files, apps..."
            className="w-full h-8 pl-9 pr-4 rounded-full bg-white/10 border border-white/5 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:bg-white/15 focus:border-white/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
            </span>
            <span className="text-[10px] font-semibold text-emerald-400">Online</span>
          </div>
          <button className="relative p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <Bell className="w-4 h-4 text-gray-300" />
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-3.5 h-3.5 text-[8px] font-bold text-white bg-red-500 rounded-full">
              3
            </span>
          </button>
          <button className="p-1.5 rounded-lg hover:bg-white/10 transition-colors hidden sm:block">
            <Settings className="w-4 h-4 text-gray-300" />
          </button>
          <button className="p-1.5 rounded-lg hover:bg-white/10 transition-colors hidden sm:block">
            <Power className="w-4 h-4 text-gray-300" />
          </button>
        </div>
      </header>

      {/* ── Main Desktop Area ── */}
      <div className="relative z-10 flex" style={{ height: 'calc(100vh - 76px)' }}>

        {/* Center: Phone Desktop */}
        <div className="flex-1 flex flex-col items-center justify-between py-6 px-4 overflow-y-auto">
          {/* Top spacing */}
          <div />

          {/* Clock Widget */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center mb-8"
          >
            <div className="text-6xl font-extralight text-white tracking-wider drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
              {timeStr || '--:--'}
            </div>
            <div className="text-sm text-white/70 mt-1.5 font-light drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
              {dateStr || 'Loading...'}
            </div>
          </motion.div>

          {/* App Grid */}
          <div className="w-full max-w-xl">
            <div className="grid grid-cols-5 gap-y-6 gap-x-4 place-items-center">
              {appGrid.flat().map((app, i) => (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15 + i * 0.03, duration: 0.3, type: 'spring', stiffness: 300 }}
                >
                  <AppIcon
                    app={app}
                    isSelected={selectedApp === app.id}
                    onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Dock Bar - Fixed at bottom */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5, type: 'spring', stiffness: 200 }}
            className="w-full max-w-md mt-8"
          >
            <div className="flex items-center justify-center gap-5 px-6 py-3.5 rounded-3xl bg-gray-900/50 backdrop-blur-xl border border-white/10 shadow-xl shadow-black/20">
              {dockApps.map((app) => (
                <DockIcon key={app.id} app={app} onClick={() => setSelectedApp(app.id)} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Toolbox Toggle Tab */}
        <button
          onClick={() => setToolOpen(!toolOpen)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-30 bg-gray-900/60 backdrop-blur-md text-white/80 px-1 py-8 rounded-l-xl hover:bg-gray-800/70 hover:text-white transition-all border border-r-0 border-white/10"
          aria-label="Toggle Toolbox"
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${toolOpen ? 'rotate-90' : '-rotate-90'}`} />
        </button>

        {/* Right Panel: Toolbox */}
        <AnimatePresence>
          {toolOpen && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-[280px] shrink-0 bg-gray-900/85 backdrop-blur-2xl border-l border-white/10 flex flex-col overflow-hidden"
            >
              {/* Toolbox Header */}
              <div className="px-4 py-3 bg-blue-500/70 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 text-white/80" />
                  <span className="text-white font-semibold text-sm">Toolbox</span>
                </div>
                <button onClick={() => setToolOpen(false)} className="p-1 rounded-md hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Tool shortcuts */}
              <div className="px-4 py-4 border-b border-white/5 shrink-0">
                <div className="grid grid-cols-4 gap-2">
                  <ToolIcon icon={Smartphone} label="Summary" />
                  <ToolIcon icon={FileText} label="Files" />
                  <ToolIcon icon={Globe} label="URL" />
                  <ToolIcon icon={CloudUpload} label="Upload" />
                </div>
              </div>

              {/* Upload destination */}
              <div className="px-4 py-3 border-b border-white/5 shrink-0">
                <p className="text-gray-500 text-[10px] font-semibold uppercase tracking-widest mb-2">Upload Destination</p>
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2.5 border border-white/5">
                  <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-gray-300 text-[11px] font-mono truncate">/sdcard/droid/upload</span>
                </div>
              </div>

              {/* Drag & Drop area */}
              <div className="flex-1 flex flex-col items-center justify-center px-6 py-6">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="w-24 h-24 rounded-2xl bg-white/5 border-2 border-dashed border-white/15 flex items-center justify-center mb-4 hover:border-blue-400/40 hover:bg-blue-400/5 transition-colors cursor-pointer"
                >
                  <CloudUpload className="w-10 h-10 text-gray-400" />
                </motion.div>
                <p className="text-gray-300 text-xs text-center font-medium mb-0.5">Drag & Drop files here</p>
                <p className="text-gray-500 text-[10px] text-center">or click to browse</p>
                <button className="mt-5 px-5 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/20">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Files
                </button>
              </div>

              {/* Device Status */}
              <div className="px-4 py-3 bg-black/30 border-t border-white/5 shrink-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-emerald-400 text-[11px] font-semibold">Samsung Galaxy S24</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div className="flex items-center gap-1 text-gray-400">
                    <Battery className="w-3 h-3 text-emerald-400" />
                    <span>78%</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <HardDrive className="w-3 h-3 text-blue-400" />
                    <span>64.2/256G</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <Signal className="w-3 h-3 text-cyan-400" />
                    <span>5G</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* App Detail Overlay */}
      <AnimatePresence>
        {selectedApp && (() => {
          const allApps = [...appGrid.flat(), ...dockApps]
          const app = allApps.find(a => a.id === selectedApp)
          if (!app) return null
          const Icon = app.icon
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center"
              onClick={() => setSelectedApp(null)}
            >
              <motion.div
                initial={{ scale: 0.7, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.7, opacity: 0, y: 20 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                className="bg-gray-900/95 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-2xl max-w-xs w-full mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col items-center text-center">
                  <div className={`w-20 h-20 rounded-[22px] bg-gradient-to-br ${app.color} flex items-center justify-center shadow-xl mb-5`}>
                    <Icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-white text-lg font-bold mb-1">{app.label}</h3>
                  <p className="text-gray-400 text-xs mb-8">Manage your {app.label.toLowerCase()} remotely from this device</p>
                  <div className="flex gap-3 w-full">
                    <button
                      onClick={() => setSelectedApp(null)}
                      className="flex-1 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white text-sm rounded-xl transition-colors font-medium"
                    >
                      Close
                    </button>
                    <button className="flex-1 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-xl transition-colors font-bold shadow-lg shadow-blue-500/25">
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

/* ── Sub-Components ── */

function AppIcon({ app, isSelected, onClick }: { app: AppItem; isSelected: boolean; onClick: () => void }) {
  const Icon = app.icon

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.92 }}
      className="flex flex-col items-center gap-1.5 group"
    >
      <div className="relative">
        <div className={`w-[52px] h-[52px] rounded-[14px] bg-gradient-to-br ${app.color} flex items-center justify-center shadow-lg transition-shadow group-hover:shadow-xl group-hover:shadow-black/30`}>
          <Icon className="w-6 h-6 text-white drop-shadow-sm" />
        </div>
        {app.badge && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9px] font-bold text-white bg-red-500 rounded-full ring-2 ring-black/30 shadow-sm">
            {app.badge}
          </span>
        )}
        {isSelected && (
          <motion.div
            layoutId="app-selected"
            className="absolute -inset-1.5 rounded-[18px] border-2 border-white/60"
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          />
        )}
      </div>
      <span className="text-[10px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] max-w-[64px] truncate">
        {app.label}
      </span>
    </motion.button>
  )
}

function DockIcon({ app, onClick }: { app: AppItem; onClick: () => void }) {
  const Icon = app.icon

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.12, y: -3 }}
      whileTap={{ scale: 0.92 }}
      className="flex flex-col items-center gap-1 group"
    >
      <div className="relative">
        <div className={`w-[48px] h-[48px] rounded-[14px] bg-gradient-to-br ${app.color} flex items-center justify-center shadow-md transition-shadow group-hover:shadow-lg group-hover:shadow-black/30`}>
          <Icon className="w-5.5 h-5.5 text-white drop-shadow-sm" style={{ width: '22px', height: '22px' }} />
        </div>
        {app.badge && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[16px] h-[16px] px-0.5 text-[8px] font-bold text-white bg-red-500 rounded-full ring-2 ring-black/30">
            {app.badge}
          </span>
        )}
      </div>
      <span className="text-[9px] font-medium text-white/70 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
        {app.label}
      </span>
    </motion.button>
  )
}

function ToolIcon({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <button className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 transition-colors">
      <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <span className="text-[9px] text-gray-400 font-medium">{label}</span>
    </button>
  )
}
