'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Music, Play, Pause, SkipForward, SkipBack } from 'lucide-react'

interface Track {
  id: string
  title: string
  artist: string
  album: string
  duration: number
  url: string
}

interface Props { onClose: () => void }

function formatDuration(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

const coverColors = ['from-pink-400 to-pink-600', 'from-violet-400 to-violet-600', 'from-cyan-400 to-cyan-600', 'from-emerald-400 to-emerald-600', 'from-amber-400 to-amber-600', 'from-blue-400 to-blue-600', 'from-teal-400 to-teal-600', 'from-rose-400 to-rose-600']

export default function MusicPanel({ onClose }: Props) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    fetch('/api/music')
      .then(r => r.json())
      .then(data => { setTracks(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // Simulate progress when playing
  useEffect(() => {
    if (!playing) return
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0
        return prev + 1
      })
    }, 300)
    return () => clearInterval(interval)
  }, [playing])

  const currentTrack = tracks.find(t => t.id === playing)

  return (
    <PanelShell title="Music" icon={<Music className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-pink-500 to-pink-600" onClose={onClose}>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : (
        <>
          <div className="space-y-1 max-h-[30vh] sm:max-h-[32vh] md:max-h-[35vh] overflow-y-auto mb-4">
            {tracks.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setPlaying(playing === t.id ? null : t.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${playing === t.id ? 'bg-pink-50' : 'hover:bg-gray-50'}`}
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${coverColors[i % coverColors.length]} flex items-center justify-center shrink-0`}>
                  {playing === t.id ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className={`text-sm font-medium truncate ${playing === t.id ? 'text-pink-600' : 'text-gray-800'}`}>{t.title}</p>
                  <p className="text-[10px] text-gray-500">{t.artist} • {t.album}</p>
                </div>
                <span className="text-[10px] text-gray-400 shrink-0">{formatDuration(t.duration)}</span>
              </button>
            ))}
          </div>

          {/* Player Bar */}
          {currentTrack && (
            <div className="border-t border-gray-100 pt-3">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${coverColors[tracks.indexOf(currentTrack) % coverColors.length]} flex items-center justify-center shrink-0`}>
                  <Music className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{currentTrack.title}</p>
                  <p className="text-[10px] text-gray-500">{currentTrack.artist}</p>
                </div>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-pink-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex items-center justify-center gap-4">
                <button className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"><SkipBack className="w-4 h-4 text-gray-600" /></button>
                <button onClick={() => setPlaying(null)} className="w-9 h-9 rounded-full bg-pink-500 hover:bg-pink-600 flex items-center justify-center transition-colors shadow-lg shadow-pink-500/25">
                  <Pause className="w-4 h-4 text-white" />
                </button>
                <button className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"><SkipForward className="w-4 h-4 text-gray-600" /></button>
              </div>
            </div>
          )}
        </>
      )}
    </PanelShell>
  )
}
