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
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-2 sm:p-3 md:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="relative w-full max-w-lg sm:max-w-xl md:max-w-2xl max-h-[85vh] sm:max-h-[80vh] md:max-h-[75vh] rounded-xl sm:rounded-2xl bg-white shadow-2xl shadow-black/20 flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Title Bar */}
          <div className={`flex items-center justify-between px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-3.5 ${color} shrink-0`}>
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-lg bg-white/20 flex items-center justify-center">
                {icon}
              </div>
              <h2 className="text-white font-bold text-xs sm:text-sm">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all"
            >
              <X className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4" />
            </button>
          </div>

          {/* Content */}
          <ScrollArea className="flex-1">
            <div className="p-3 sm:p-4 md:p-5">
              {children}
            </div>
          </ScrollArea>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
