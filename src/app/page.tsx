'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Smartphone, Search, Settings, Power, Bell, Wifi, Globe,
  Phone, MessageSquare, FileText, Image, Video, Music,
  Camera, Users, MapPin, Radio, Compass, MonitorSmartphone,
  Grid3X3, PlusCircle, HelpCircle, User, Lock,
  Upload, Folder, ChevronDown, X, HardDrive, CloudUpload,
  Battery, Signal, Volume2, Bluetooth, Cpu, Download,
  CheckCircle, Clock, Zap, Shield, RefreshCw, Cable
} from 'lucide-react'
import LoginModal from '@/components/login/LoginModal'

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
  const [loginOpen, setLoginOpen] = useState(false)
  const [connectedDevice, setConnectedDevice] = useState<{ name: string; model: string; android: string } | null>(null)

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
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/android-bg.jpg')", filter: 'blur(8px)', transform: 'scale(1.1)' }}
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
          <button
            onClick={() => setLoginOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/30 hover:bg-teal-500/30 transition-colors"
          >
            <Cable className="w-3.5 h-3.5 text-teal-400" />
            <span className="text-[11px] font-semibold text-teal-400 hidden sm:inline">
              {connectedDevice ? connectedDevice.name : 'Connect Device'}
            </span>
          </button>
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
              initial={{ x: 380, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 380, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-[360px] shrink-0 bg-gray-950/90 backdrop-blur-2xl border-l border-white/10 flex flex-col overflow-hidden"
            >
              {/* ── Toolbox Header ── */}
              <div className="px-5 py-4 bg-gradient-to-r from-blue-600/80 to-blue-500/60 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                    <Grid3X3 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <span className="text-white font-bold text-sm block leading-tight">Toolbox</span>
                    <span className="text-blue-100 text-[10px]">Device Management</span>
                  </div>
                </div>
                <button onClick={() => setToolOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* ── Scrollable Content ── */}
              <div className="flex-1 overflow-y-auto">

                {/* Quick Tools Grid */}
                <div className="px-5 py-4 border-b border-white/5">
                  <SectionLabel icon={Zap} label="Quick Tools" />
                  <div className="grid grid-cols-4 gap-2.5 mt-3">
                    <ToolButton icon={Smartphone} label="Summary" color="bg-blue-500/20" />
                    <ToolButton icon={FileText} label="Files" color="bg-amber-500/20" />
                    <ToolButton icon={Globe} label="URL" color="bg-emerald-500/20" />
                    <ToolButton icon={CloudUpload} label="Upload" color="bg-violet-500/20" />
                    <ToolButton icon={Download} label="Install" color="bg-rose-500/20" />
                    <ToolButton icon={Shield} label="Security" color="bg-cyan-500/20" />
                    <ToolButton icon={RefreshCw} label="Sync" color="bg-orange-500/20" />
                    <ToolButton icon={Clock} label="History" color="bg-pink-500/20" />
                  </div>
                </div>

                {/* Device Info */}
                <div className="px-5 py-4 border-b border-white/5">
                  <SectionLabel icon={Smartphone} label="Device Info" />
                  <div className="mt-3 bg-white/5 rounded-xl p-4 border border-white/5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Smartphone className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-white text-sm font-semibold">Samsung Galaxy S24</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                          </span>
                          <span className="text-emerald-400 text-[10px] font-semibold">Online</span>
                          <span className="text-gray-500 text-[10px]">• Android 14</span>
                        </div>
                      </div>
                    </div>

                    {/* Resource bars */}
                    <div className="space-y-3">
                      <ResourceBar icon={<Battery className="w-3.5 h-3.5" />} label="Battery" value="78%" percent={78} color="bg-emerald-500" track="bg-emerald-500/20" />
                      <ResourceBar icon={<HardDrive className="w-3.5 h-3.5" />} label="Storage" value="64.2 / 256 GB" percent={25} color="bg-blue-500" track="bg-blue-500/20" />
                      <ResourceBar icon={<Cpu className="w-3.5 h-3.5" />} label="RAM" value="4.2 / 12 GB" percent={35} color="bg-violet-500" track="bg-violet-500/20" />
                    </div>

                    {/* Quick stats row */}
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <StatChip icon={<Signal className="w-3 h-3" />} label="5G" color="text-cyan-400" />
                      <StatChip icon={<Wifi className="w-3 h-3" />} label="Wi-Fi" color="text-blue-400" />
                      <StatChip icon={<Bluetooth className="w-3 h-3" />} label="Active" color="text-purple-400" />
                    </div>
                  </div>
                </div>

                {/* Upload Destination */}
                <div className="px-5 py-4 border-b border-white/5">
                  <SectionLabel icon={Folder} label="Upload Destination" />
                  <div className="mt-3 flex items-center gap-2.5 bg-white/5 rounded-xl px-4 py-3 border border-white/5">
                    <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-gray-300 text-xs font-mono">/sdcard/droidcontrol/upload</span>
                  </div>
                </div>

                {/* Drag & Drop Upload */}
                <div className="px-5 py-4 border-b border-white/5">
                  <SectionLabel icon={CloudUpload} label="File Transfer" />
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className="mt-3 flex flex-col items-center py-8 rounded-xl border-2 border-dashed border-white/10 hover:border-blue-400/30 hover:bg-blue-400/5 transition-colors cursor-pointer"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-3">
                      <CloudUpload className="w-8 h-8 text-blue-400" />
                    </div>
                    <p className="text-gray-200 text-sm font-semibold mb-0.5">Drag & Drop files here</p>
                    <p className="text-gray-500 text-[11px]">or click to browse • up to 2GB</p>
                    <button className="mt-4 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/25">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Files
                    </button>
                  </motion.div>
                </div>

                {/* Recent Activity */}
                <div className="px-5 py-4">
                  <SectionLabel icon={Clock} label="Recent Activity" />
                  <div className="mt-3 space-y-2">
                    <ActivityItem icon={<CheckCircle className="w-3.5 h-3.5" />} text="Telegram v10.8 installed" time="2 min ago" iconColor="text-emerald-400" />
                    <ActivityItem icon={<Upload className="w-3.5 h-3.5" />} text="report.pdf uploaded" time="15 min ago" iconColor="text-blue-400" />
                    <ActivityItem icon={<Download className="w-3.5 h-3.5" />} text="VLC Player installing… 65%" time="Just now" iconColor="text-amber-400" />
                    <ActivityItem icon={<RefreshCw className="w-3.5 h-3.5" />} text="Files synced successfully" time="1 hr ago" iconColor="text-violet-400" />
                  </div>
                </div>
              </div>

              {/* ── Footer Status ── */}
              <div className="px-5 py-3 bg-black/40 border-t border-white/5 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span className="text-emerald-400 text-[11px] font-semibold">Connected</span>
                  </div>
                  <span className="text-gray-500 text-[10px]">{timeStr || '--:--'}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Login Modal */}
      <AnimatePresence>
        {loginOpen && (
          <LoginModal
            onConnect={(deviceInfo) => {
              setConnectedDevice(deviceInfo)
              setLoginOpen(false)
            }}
            onClose={() => setLoginOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Connected Device Toast */}
      <AnimatePresence>
        {connectedDevice && !loginOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 40, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-xl bg-emerald-600/90 backdrop-blur-lg border border-emerald-400/30 shadow-xl shadow-emerald-500/20"
          >
            <CheckCircle className="w-5 h-5 text-white" />
            <div>
              <p className="text-white text-sm font-semibold">{connectedDevice.name} Connected</p>
              <p className="text-emerald-100/70 text-xs">{connectedDevice.model} • Android {connectedDevice.android}</p>
            </div>
            <button onClick={() => setConnectedDevice(null)} className="ml-3 p-1 rounded-lg hover:bg-white/10 transition-colors">
              <X className="w-4 h-4 text-white/60" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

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

function ToolButton({ icon: Icon, label, color }: { icon: React.ComponentType<{ className?: string }>; label: string; color: string }) {
  return (
    <button className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-white/5 transition-colors group">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
        <Icon className="w-4.5 h-4.5 text-white" style={{ width: '18px', height: '18px' }} />
      </div>
      <span className="text-[9px] text-gray-400 font-medium group-hover:text-gray-300 transition-colors">{label}</span>
    </button>
  )
}

function SectionLabel({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="w-3.5 h-3.5 text-gray-500" />
      <span className="text-gray-400 text-[11px] font-semibold uppercase tracking-widest">{label}</span>
    </div>
  )
}

function ResourceBar({ icon, label, value, percent, color, track }: { icon: React.ReactNode; label: string; value: string; percent: number; color: string; track: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-gray-300">
          {icon}
          <span className="text-[11px] font-medium">{label}</span>
        </div>
        <span className="text-[11px] text-gray-500">{value}</span>
      </div>
      <div className={`h-1.5 rounded-full ${track} overflow-hidden`}>
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function StatChip({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/5 justify-center">
      <span className={color}>{icon}</span>
      <span className="text-[10px] text-gray-300 font-medium">{label}</span>
    </div>
  )
}

function ActivityItem({ icon, text, time, iconColor }: { icon: React.ReactNode; text: string; time: string; iconColor: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.07] transition-colors">
      <div className={`${iconColor} shrink-0`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-gray-200 text-[11px] font-medium truncate">{text}</p>
      </div>
      <span className="text-gray-600 text-[10px] shrink-0">{time}</span>
    </div>
  )
}
