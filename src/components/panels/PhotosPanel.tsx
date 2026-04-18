'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Image as ImageIcon, Download, Maximize2, X } from 'lucide-react'

interface Photo {
  id: string
  name: string
  url: string
  size: number
  album: string
  width: number
  height: number
  createdAt: string
}

interface Props { onClose: () => void }

function formatSize(bytes: number) {
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB'
  return (bytes / 1024).toFixed(0) + ' KB'
}

const albumColors = ['from-rose-400 to-pink-500', 'from-amber-400 to-orange-500', 'from-emerald-400 to-teal-500', 'from-blue-400 to-indigo-500', 'from-violet-400 to-purple-500', 'from-cyan-400 to-sky-500', 'from-lime-400 to-green-500', 'from-fuchsia-400 to-pink-500']

export default function PhotosPanel({ onClose }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [album, setAlbum] = useState('All')
  const [selected, setSelected] = useState<Photo | null>(null)

  useEffect(() => {
    fetch('/api/photos')
      .then(r => r.json())
      .then(data => { setPhotos(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const albums = ['All', ...Array.from(new Set(photos.map(p => p.album)))]
  const displayed = album === 'All' ? photos : photos.filter(p => p.album === album)

  return (
    <PanelShell title="Photos" icon={<ImageIcon className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-rose-500 to-rose-600" onClose={onClose}>
      <div className="flex gap-1.5 mb-4 flex-wrap">
        {albums.map(a => (
          <button key={a} onClick={() => setAlbum(a)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${album === a ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {a}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="grid grid-cols-4 gap-2 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {displayed.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setSelected(p)}
              className="aspect-square rounded-xl overflow-hidden relative group"
            >
              <div className={`w-full h-full bg-gradient-to-br ${albumColors[i % albumColors.length]} flex items-center justify-center`}>
                <ImageIcon className="w-6 h-6 text-white/60" />
              </div>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Photo Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-8" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className={`w-full aspect-[4/3] bg-gradient-to-br ${albumColors[photos.indexOf(selected) % albumColors.length]} flex items-center justify-center`}>
              <ImageIcon className="w-16 h-16 text-white/40" />
            </div>
            <div className="p-4">
              <h3 className="font-bold text-gray-800">{selected.name}</h3>
              <div className="mt-2 space-y-1 text-xs text-gray-500">
                <p>Album: <span className="text-gray-700">{selected.album}</span></p>
                <p>Size: <span className="text-gray-700">{formatSize(selected.size)}</span></p>
                <p>Dimensions: <span className="text-gray-700">{selected.width} x {selected.height}</span></p>
              </div>
              <button onClick={() => setSelected(null)} className="mt-3 w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-700 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </PanelShell>
  )
}
