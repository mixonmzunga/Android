'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'

interface PanelShellProps {
  title: string
  icon: React.ReactNode
  color: string
  onClose: () => void
  children: React.ReactNode
}

export default function PanelShell({ title, icon, color, onClose, children }: PanelShellProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="relative w-full max-w-2xl max-h-[75vh] rounded-2xl bg-white shadow-2xl shadow-black/20 flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Title Bar */}
          <div className={`flex items-center justify-between px-5 py-3.5 ${color} shrink-0`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                {icon}
              </div>
              <h2 className="text-white font-bold text-sm">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <ScrollArea className="flex-1">
            <div className="p-5">
              {children}
            </div>
          </ScrollArea>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
