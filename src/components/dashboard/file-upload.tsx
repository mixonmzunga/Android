'use client'

import { useState, type DragEvent } from 'react'
import { CloudUpload, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'

export function FileUpload() {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 transition-all duration-200 sm:p-10 ${
          isDragOver
            ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
            : 'border-gray-300 bg-gray-50/50 hover:border-blue-400 hover:bg-blue-50/30'
        }`}
      >
        <motion.div
          animate={isDragOver ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className={`flex size-14 items-center justify-center rounded-full transition-colors ${
            isDragOver ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
          }`}
        >
          <CloudUpload className="size-7" />
        </motion.div>

        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">
            Drag &amp; Drop files to upload to device
          </p>
          <p className="mt-1 text-xs text-gray-400">Supports all file types up to 2GB</p>
        </div>

        <Button size="sm" className="gap-2 bg-blue-500 hover:bg-blue-600 text-white shadow-sm">
          <Upload className="size-4" />
          Upload Files
        </Button>
      </div>
    </div>
  )
}
