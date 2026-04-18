'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Video, Play, Clock, HardDrive } from 'lucide-react'

interface VideoItem {
  id: string
  name: string
  url: string
  size: number
  duration: number
  createdAt: string
}

interface Props { onClose: () => void }

function formatSize(bytes: number) {
  if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(1) + ' GB'
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB'
  return (bytes / 1024).toFixed(0) + ' KB'
}

function formatDuration(s: number) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

const colors = ['from-red-400 to-red-600', 'from-orange-400 to-orange-600', 'from-amber-400 to-amber-600', 'from-rose-400 to-rose-600', 'from-pink-400 to-pink-600']

export default function VideosPanel({ onClose }: Props) {
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/videos')
      .then(r => r.json())
      .then(data => { setVideos(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <PanelShell title="Videos" icon={<Video className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-red-500 to-red-600" onClose={onClose}>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : videos.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">No videos found</div>
      ) : (
        <div className="space-y-2 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {videos.map((v, i) => (
            <div key={v.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div className={`w-16 h-10 rounded-lg bg-gradient-to-br ${colors[i % colors.length]} flex items-center justify-center shrink-0`}>
                <Play className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{v.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="flex items-center gap-1 text-[10px] text-gray-500">
                    <Clock className="w-3 h-3" /> {formatDuration(v.duration)}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-gray-500">
                    <HardDrive className="w-3 h-3" /> {formatSize(v.size)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
