'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface CallLog {
  id: string
  contactId: string
  duration: number
  type: string
  createdAt: string
  contact: { id: string; name: string; phone: string } | null
}

interface Props { onClose: () => void }

function formatDuration(s: number) {
  if (s === 0) return 'Missed'
  const m = Math.floor(s / 60)
  const sec = s % 60
  if (m > 0) return `${m}m ${sec}s`
  return `${sec}s`
}

const tabs = ['All', 'Missed', 'Incoming', 'Outgoing']

export default function CallLogsPanel({ onClose }: Props) {
  const [logs, setLogs] = useState<CallLog[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/call-logs')
      .then(r => r.json())
      .then(data => { setLogs(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = logs.filter(l => {
    if (tab !== 'All' && l.type !== tab.toLowerCase()) return false
    if (search && !l.contact?.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const typeIcon = (type: string) => {
    switch (type) {
      case 'incoming': return <PhoneIncoming className="w-4 h-4 text-green-500" />
      case 'outgoing': return <PhoneOutgoing className="w-4 h-4 text-blue-500" />
      case 'missed': return <PhoneMissed className="w-4 h-4 text-red-500" />
      default: return <Phone className="w-4 h-4 text-gray-400" />
    }
  }

  const typeLabel = (type: string) => {
    switch (type) {
      case 'incoming': return 'Incoming'
      case 'outgoing': return 'Outgoing'
      case 'missed': return 'Missed'
      default: return type
    }
  }

  return (
    <PanelShell title="Call Logs" icon={<Phone className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-cyan-500 to-cyan-600" onClose={onClose}>
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <Input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-8 text-xs" />
      </div>
      <div className="flex gap-1.5 mb-4">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === t ? 'bg-cyan-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {t}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">No call logs found</div>
      ) : (
        <div className="space-y-1.5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {filtered.map(log => (
            <div key={log.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                {typeIcon(log.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${log.type === 'missed' ? 'text-red-600' : 'text-gray-800'}`}>{log.contact?.name || 'Unknown'}</p>
                <p className="text-[10px] text-gray-500">{log.contact?.phone} • {typeLabel(log.type)}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-600">{formatDuration(log.duration)}</p>
                <p className="text-[10px] text-gray-400">{new Date(log.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
