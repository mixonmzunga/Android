'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Bell, CheckCircle, Info, AlertTriangle, XCircle, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Notification {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  appName: string | null
  createdAt: string
}

interface Props { onClose: () => void }

const typeConfig: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  success: { icon: <CheckCircle className="w-4 h-4" />, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  info: { icon: <Info className="w-4 h-4" />, color: 'text-blue-500', bg: 'bg-blue-50' },
  warning: { icon: <AlertTriangle className="w-4 h-4" />, color: 'text-amber-500', bg: 'bg-amber-50' },
  error: { icon: <XCircle className="w-4 h-4" />, color: 'text-red-500', bg: 'bg-red-50' },
}

export default function NotificationsPanel({ onClose }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(data => { setNotifications(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const markAllRead = async () => {
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ read: true }) })
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const unread = notifications.filter(n => !n.read).length

  return (
    <PanelShell title="Notifications" icon={<Bell className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-amber-500 to-amber-600" onClose={onClose}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{notifications.length} notifications</span>
          {unread > 0 && <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-500 text-white rounded-full">{unread} new</span>}
        </div>
        {unread > 0 && (
          <Button onClick={markAllRead} variant="ghost" size="sm" className="h-7 text-xs">
            <Check className="w-3 h-3 mr-1" /> Mark all read
          </Button>
        )}
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">No notifications</div>
      ) : (
        <div className="space-y-1.5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {notifications.map(n => {
            const config = typeConfig[n.type] || typeConfig.info
            return (
              <button
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors text-left ${n.read ? 'hover:bg-gray-50' : 'bg-gray-50/80 hover:bg-gray-100'}`}
              >
                <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center shrink-0 mt-0.5 ${config.color}`}>
                  {config.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className={`text-sm font-medium truncate ${n.read ? 'text-gray-600' : 'text-gray-800'}`}>{n.title}</p>
                    {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-gray-500 line-clamp-2">{n.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {n.appName && <span className="text-[9px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{n.appName}</span>}
                    <span className="text-[9px] text-gray-400">{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </PanelShell>
  )
}
