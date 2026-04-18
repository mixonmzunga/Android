'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Radio, Play, Pause, Star, Volume2 } from 'lucide-react'

interface Ringtone {
  id: string
  name: string
  artist: string | null
  duration: number
  url: string
  isDefault: boolean
}

interface Props { onClose: () => void }

function formatDuration(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const colors = ['from-orange-400 to-orange-600', 'from-yellow-400 to-yellow-600', 'from-red-400 to-red-600', 'from-amber-400 to-amber-600', 'from-rose-400 to-rose-600']

export default function RingtonesPanel({ onClose }: Props) {
  const [ringtones, setRingtones] = useState<Ringtone[]>([])
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/ringtones')
      .then(r => r.json())
      .then(data => { setRingtones(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <PanelShell title="Ringtones" icon={<Radio className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-orange-500 to-orange-600" onClose={onClose}>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="space-y-1.5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {ringtones.map((r, i) => (
            <div key={r.id} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${playing === r.id ? 'bg-orange-50' : 'hover:bg-gray-50'}`}>
              <button
                onClick={() => setPlaying(playing === r.id ? null : r.id)}
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors[i % colors.length]} flex items-center justify-center shrink-0 shadow-sm`}
              >
                {playing === r.id ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-gray-800 truncate">{r.name}</p>
                  {r.isDefault && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-gray-500">{r.artist || 'System'}</span>
                  <span className="text-[10px] text-gray-400">•</span>
                  <span className="flex items-center gap-1 text-[10px] text-gray-500"><Volume2 className="w-3 h-3" /> {formatDuration(r.duration)}</span>
                </div>
              </div>
              <button className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors ${r.isDefault ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                {r.isDefault ? 'Default' : 'Set'}
              </button>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
