'use client'

import { Image, FileText, Video, Music, Package } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface RecentFile {
  name: string
  size: string
  date: string
  type: 'image' | 'document' | 'video' | 'music' | 'apk'
  icon: LucideIcon
  iconColor: string
  iconBg: string
}

const recentFiles: RecentFile[] = [
  {
    name: 'Vacation Photo.jpg',
    size: '4.2 MB',
    date: 'Feb 28, 2025',
    type: 'image',
    icon: Image,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-100',
  },
  {
    name: 'Project Report.pdf',
    size: '1.8 MB',
    date: 'Feb 27, 2025',
    type: 'document',
    icon: FileText,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100',
  },
  {
    name: 'Meeting Notes.docx',
    size: '256 KB',
    date: 'Feb 26, 2025',
    type: 'document',
    icon: FileText,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100',
  },
  {
    name: 'Birthday Video.mp4',
    size: '128 MB',
    date: 'Feb 25, 2025',
    type: 'video',
    icon: Video,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-100',
  },
  {
    name: 'Song Collection.mp3',
    size: '8.5 MB',
    date: 'Feb 24, 2025',
    type: 'music',
    icon: Music,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-100',
  },
  {
    name: 'App Update.apk',
    size: '45 MB',
    date: 'Feb 23, 2025',
    type: 'apk',
    icon: Package,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-100',
  },
]

export function RecentFiles() {
  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Recent Files</h3>
        <button className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
          View All
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recentFiles.map((file, i) => (
          <motion.div
            key={file.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
            className="group flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-colors cursor-pointer hover:border-gray-200"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${file.iconBg} ${file.iconColor} transition-transform group-hover:scale-110`}
            >
              <file.icon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">{file.name}</p>
              <p className="mt-0.5 text-xs text-gray-500">
                {file.size} &bull; {file.date}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
