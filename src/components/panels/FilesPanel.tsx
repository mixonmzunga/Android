'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { Folder, FileText, Image as ImageIcon, Music, Video, ChevronRight, ArrowUp, Upload, Home } from 'lucide-react'

interface FileItem {
  id: string
  name: string
  path: string
  size: number
  type: string
  mimeType: string | null
  createdAt: string
}

interface Props { onClose: () => void }

function formatSize(bytes: number) {
  if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(1) + ' GB'
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB'
  if (bytes >= 1024) return (bytes / 1024).toFixed(0) + ' KB'
  return bytes + ' B'
}

function getFileIcon(item: FileItem) {
  if (item.type === 'folder') return <Folder className="w-5 h-5 text-amber-500" />
  const mime = item.mimeType || ''
  if (mime.startsWith('image/')) return <ImageIcon className="w-5 h-5 text-rose-500" />
  if (mime.startsWith('audio/')) return <Music className="w-5 h-5 text-pink-500" />
  if (mime.startsWith('video/')) return <Video className="w-5 h-5 text-red-500" />
  return <FileText className="w-5 h-5 text-blue-500" />
}

export default function FilesPanel({ onClose }: Props) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPath, setCurrentPath] = useState('/sdcard')

  useEffect(() => {
    let cancelled = false
    fetch(`/api/files?path=${encodeURIComponent(currentPath)}`)
      .then(r => r.json())
      .then(data => { if (!cancelled) { setFiles(data); setLoading(false) } })
      .catch(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [currentPath])

  const pathParts = currentPath.split('/').filter(Boolean)

  const navigateTo = (path: string) => {
    setLoading(true)
    setCurrentPath(path)
  }
  const goUp = () => {
    const parts = currentPath.split('/')
    parts.pop()
    navigateTo(parts.join('/') || '/')
  }

  const folders = files.filter(f => f.type === 'folder')
  const fileItems = files.filter(f => f.type === 'file')

  return (
    <PanelShell title="Files" icon={<Folder className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-amber-500 to-amber-600" onClose={onClose}>
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 mb-3 text-xs overflow-x-auto">
        <button onClick={() => navigateTo('/sdcard')} className="text-amber-600 hover:text-amber-700 font-medium shrink-0">
          <Home className="w-3.5 h-3.5" />
        </button>
        {pathParts.slice(1).map((part, i) => (
          <span key={i} className="flex items-center gap-1 shrink-0">
            <ChevronRight className="w-3 h-3 text-gray-400" />
            <button
              onClick={() => navigateTo('/' + pathParts.slice(0, i + 2).join('/'))}
              className="text-gray-600 hover:text-amber-600 font-medium"
            >
              {part}
            </button>
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mb-3">
        <button onClick={goUp} disabled={currentPath === '/sdcard'} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-700 transition-colors disabled:opacity-40">
          <ArrowUp className="w-3.5 h-3.5" /> Up
        </button>
        <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-xs font-medium text-white transition-colors">
          <Upload className="w-3.5 h-3.5" /> Upload
        </button>
        <span className="text-[10px] text-gray-400 ml-auto">{files.length} items</span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <Folder className="w-10 h-10 mb-2 text-gray-300" />
          <p className="text-sm">Empty folder</p>
        </div>
      ) : (
        <div className="space-y-0.5 max-h-[35vh] sm:max-h-[40vh] overflow-y-auto">
          {[...folders, ...fileItems].map(f => (
            <button
              key={f.id}
              onClick={() => f.type === 'folder' && navigateTo(f.path)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
            >
              {getFileIcon(f)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{f.name}</p>
                {f.type === 'file' && <p className="text-[10px] text-gray-400">{formatSize(f.size)}</p>}
              </div>
              {f.type === 'folder' && <ChevronRight className="w-4 h-4 text-gray-300" />}
            </button>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
