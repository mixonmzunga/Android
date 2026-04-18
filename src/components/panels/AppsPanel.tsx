'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Grid3X3, Download, Trash2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface App {
  id: string
  name: string
  packageId: string
  version: string
  size: number
  installed: boolean
  system: boolean
}

interface Props { onClose: () => void }

function formatSize(bytes: number) {
  if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(1) + ' GB'
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB'
  return (bytes / 1024).toFixed(0) + ' KB'
}

const appColors = ['from-green-400 to-green-600', 'from-blue-400 to-blue-600', 'from-red-400 to-red-600', 'from-yellow-400 to-yellow-600', 'from-purple-400 to-purple-600', 'from-pink-400 to-pink-600', 'from-teal-400 to-teal-600', 'from-orange-400 to-orange-600', 'from-cyan-400 to-cyan-600', 'from-indigo-400 to-indigo-600', 'from-gray-400 to-gray-600', 'from-amber-400 to-amber-600']

type Tab = 'all' | 'installed' | 'system'

export default function AppsPanel({ onClose }: Props) {
  const [apps, setApps] = useState<App[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/apps')
      .then(r => r.json())
      .then(data => { setApps(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = apps.filter(a => {
    if (tab === 'installed' && !a.installed) return false
    if (tab === 'system' && !a.system) return false
    if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const toggleInstall = async (app: App) => {
    const newInstalled = !app.installed
    await fetch('/api/apps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: app.id, installed: newInstalled }),
    })
    setApps(prev => prev.map(a => a.id === app.id ? { ...a, installed: newInstalled } : a))
  }

  return (
    <PanelShell title="Apps" icon={<Grid3X3 className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-violet-500 to-violet-600" onClose={onClose}>
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <Input placeholder="Search apps..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-8 text-xs" />
      </div>
      <div className="flex gap-1.5 mb-4">
        <button onClick={() => setTab('all')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === 'all' ? 'bg-violet-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All ({apps.length})</button>
        <button onClick={() => setTab('installed')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === 'installed' ? 'bg-violet-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Installed ({apps.filter(a => a.installed).length})</button>
        <button onClick={() => setTab('system')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === 'system' ? 'bg-violet-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>System ({apps.filter(a => a.system).length})</button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="space-y-1.5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {filtered.map((a, i) => (
            <div key={a.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${appColors[i % appColors.length]} flex items-center justify-center shrink-0`}>
                <span className="text-white text-xs font-bold">{a.name.slice(0, 2)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-gray-800 truncate">{a.name}</p>
                  {a.system && <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gray-100 text-gray-500 rounded">SYS</span>}
                </div>
                <p className="text-[10px] text-gray-500">{a.packageId} • v{a.version} • {formatSize(a.size)}</p>
              </div>
              <button
                onClick={() => toggleInstall(a)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                  a.installed ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'
                }`}
              >
                {a.installed ? <span className="flex items-center gap-1"><Trash2 className="w-3 h-3" /> Uninstall</span> : <span className="flex items-center gap-1"><Download className="w-3 h-3" /> Install</span>}
              </button>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
