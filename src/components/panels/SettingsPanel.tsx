'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Settings, Bell, Moon, RefreshCw, Shield, MonitorSmartphone, Wifi, Bluetooth } from 'lucide-react'
import { Switch } from '@/components/ui/switch'

interface Props { onClose: () => void }

export default function SettingsPanel({ onClose }: Props) {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => { setSettings(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const updateSetting = async (key: string, value: string) => {
    setSaving(true)
    setSettings(prev => ({ ...prev, [key]: value }))
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    })
    setSaving(false)
  }

  const settingGroups = [
    {
      title: 'General',
      icon: <Settings className="w-4 h-4" />,
      items: [
        { key: 'auto_sync', label: 'Auto Sync', description: 'Automatically sync device data', type: 'toggle' },
        { key: 'connection_timeout', label: 'Connection Timeout', description: 'Seconds before connection timeout', type: 'number' },
      ]
    },
    {
      title: 'Display & Notifications',
      icon: <Bell className="w-4 h-4" />,
      items: [
        { key: 'notifications', label: 'Notifications', description: 'Show device notifications', type: 'toggle' },
        { key: 'dark_mode', label: 'Dark Mode', description: 'Use dark theme on device', type: 'toggle' },
        { key: 'screenshot_quality', label: 'Screenshot Quality', description: 'Quality of captured screenshots', type: 'select', options: ['low', 'medium', 'high'] },
      ]
    },
    {
      title: 'Security',
      icon: <Shield className="w-4 h-4" />,
      items: [
        { key: 'auto_sync', label: 'Secure Connection', description: 'Use encrypted connection', type: 'toggle', override: 'true' },
      ]
    }
  ]

  return (
    <PanelShell title="Settings" icon={<Settings className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-gray-600 to-gray-700" onClose={onClose}>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="space-y-5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {settingGroups.map(group => (
            <div key={group.title}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-gray-500">{group.icon}</span>
                <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wider">{group.title}</h3>
              </div>
              <div className="space-y-1">
                {group.items.map(item => {
                  const val = item.override || settings[item.key] || ''
                  return (
                    <div key={item.key} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.label}</p>
                        <p className="text-[10px] text-gray-500">{item.description}</p>
                      </div>
                      {item.type === 'toggle' && (
                        <Switch
                          checked={val === 'true'}
                          onCheckedChange={(checked) => updateSetting(item.key, checked ? 'true' : 'false')}
                        />
                      )}
                      {item.type === 'number' && (
                        <input
                          type="number"
                          value={val}
                          onChange={e => updateSetting(item.key, e.target.value)}
                          className="w-16 h-7 px-2 rounded-lg border border-gray-200 text-xs text-gray-700 text-center focus:outline-none focus:border-teal-400"
                        />
                      )}
                      {item.type === 'select' && (
                        <select
                          value={val}
                          onChange={e => updateSetting(item.key, e.target.value)}
                          className="h-7 px-2 rounded-lg border border-gray-200 text-xs text-gray-700 focus:outline-none focus:border-teal-400"
                        >
                          {item.options?.map(opt => (
                            <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
