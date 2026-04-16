'use client'

import {
  Smartphone,
  LayoutDashboard,
  FolderOpen,
  Grid3X3,
  MessageSquare,
  Phone,
  Bell,
  MonitorSmartphone,
  Settings,
  HardDrive,
} from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { motion } from 'framer-motion'

export type NavItemKey =
  | 'dashboard'
  | 'files'
  | 'apps'
  | 'messages'
  | 'calls'
  | 'notifications'
  | 'screen-mirror'
  | 'settings'

interface NavItem {
  key: NavItemKey
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
}

const navItems: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'files', label: 'Files', icon: FolderOpen },
  { key: 'apps', label: 'Apps', icon: Grid3X3 },
  { key: 'messages', label: 'Messages', icon: MessageSquare, badge: 5 },
  { key: 'calls', label: 'Calls', icon: Phone, badge: 2 },
  { key: 'notifications', label: 'Notifications', icon: Bell, badge: 18 },
  { key: 'screen-mirror', label: 'Screen Mirror', icon: MonitorSmartphone },
  { key: 'settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  activeItem: NavItemKey
  onItemClick: (key: NavItemKey) => void
}

const storageUsed = 64.2
const storageTotal = 256
const storagePercent = Math.round((storageUsed / storageTotal) * 100)

export function Sidebar({ activeItem, onItemClick }: SidebarProps) {
  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col shrink-0">
      {/* Logo Area */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-gray-100 shrink-0">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm shadow-blue-200">
          <Smartphone className="w-5 h-5 text-white" />
        </div>
        <span className="text-lg font-bold text-gray-900 tracking-tight">
          DroidControl
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-3 overflow-y-auto">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = activeItem === item.key
            const Icon = item.icon

            return (
              <li key={item.key}>
                <button
                  onClick={() => onItemClick(item.key)}
                  className={`
                    group relative flex items-center gap-3 w-full px-4 py-2.5 rounded-xl
                    text-sm font-medium transition-all duration-150
                    ${
                      isActive
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {/* Active indicator bar */}
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-blue-500"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}

                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-blue-500'
                        : 'text-gray-400 group-hover:text-gray-600'
                    }`}
                  />
                  <span className="flex-1 text-left">{item.label}</span>

                  {/* Badge for notifications */}
                  {item.badge && (
                    <span className={`flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Device Info */}
      <div className="px-3 pb-4 pt-2 border-t border-gray-100 shrink-0">
        <div className="bg-gray-50/80 rounded-2xl p-4">
          {/* Device name & status */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-gray-200 to-gray-300">
              <Smartphone className="w-4 h-4 text-gray-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 truncate">
                Samsung Galaxy S24
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-xs text-emerald-600 font-medium">
                  Online
                </span>
              </div>
            </div>
          </div>

          {/* Storage */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-xs text-gray-500 font-medium">Storage</span>
              </div>
              <span className="text-xs text-gray-500 font-medium">
                {storageUsed} GB / {storageTotal} GB
              </span>
            </div>
            <Progress
              value={storagePercent}
              className="h-1.5 bg-gray-200 [&>[data-slot=progress-indicator]]:bg-blue-500"
            />
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
