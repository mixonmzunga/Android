'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PanelShell from './PanelShell'
import {
  Camera, RotateCw, ZoomIn, Circle, SwitchCamera,
  Flashlight, Timer, Settings, Image as ImageIcon,
  Video, ChevronUp, Aperture, HDR, Grid3X3, Sparkles
} from 'lucide-react'

interface Props { onClose: () => void }

type CameraMode = 'Photo' | 'Video' | 'Portrait' | 'Night' | 'Pro'
type FlashMode = 'auto' | 'on' | 'off'
type CameraFacing = 'back' | 'front'

// Simulated gallery photos
const galleryPhotos = [
  { id: 1, color: 'from-rose-400 to-pink-500' },
  { id: 2, color: 'from-amber-400 to-orange-500' },
  { id: 3, color: 'from-sky-400 to-blue-500' },
  { id: 4, color: 'from-emerald-400 to-teal-500' },
]

const modes: CameraMode[] = ['Photo', 'Video', 'Portrait', 'Night', 'Pro']

export default function CameraPanel({ onClose }: Props) {
  const [mode, setMode] = useState<CameraMode>('Photo')
  const [flash, setFlash] = useState<FlashMode>('auto')
  const [facing, setFacing] = useState<CameraFacing>('back')
  const [zoom, setZoom] = useState(1)
  const [timer, setTimer] = useState(0)
  const [showGrid, setShowGrid] = useState(true)
  const [hdr, setHdr] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const [recording, setRecording] = useState(false)
  const [recordTime, setRecordTime] = useState(0)
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(null)
  const [exposure, setExposure] = useState(0)
  const viewfinderRef = useRef<HTMLDivElement>(null)
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Recording timer
  useEffect(() => {
    if (recording) {
      recordIntervalRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1)
      }, 1000)
    }
    return () => {
      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current)
    }
  }, [recording])

  // Reset record time when recording stops
  const handleStopRecording = useCallback(() => {
    setRecording(false)
    setRecordTime(0)
  }, [])

  // Focus point animation - auto dismiss
  useEffect(() => {
    if (focusPoint) {
      const t = setTimeout(() => setFocusPoint(null), 1500)
      return () => clearTimeout(t)
    }
  }, [focusPoint])

  const handleViewfinderTap = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setFocusPoint({ x, y })
  }, [])

  const handleCapture = useCallback(() => {
    if (mode === 'Video') {
      if (!recording) {
        setRecording(true)
      } else {
        handleStopRecording()
      }
      return
    }

    setCapturing(true)
    setTimeout(() => setCapturing(false), 300)
  }, [mode, recording, handleStopRecording])

  const cycleFlash = useCallback(() => {
    setFlash(prev => prev === 'auto' ? 'on' : prev === 'on' ? 'off' : 'auto')
  }, [])

  const formatRecordTime = (s: number) => {
    const min = Math.floor(s / 60)
    const sec = s % 60
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const flashIcon = () => {
    if (flash === 'on') return <Flashlight className="w-4 h-4 text-yellow-400" />
    if (flash === 'off') return <Flashlight className="w-4 h-4 text-gray-400 line-through" />
    return <span className="text-[10px] font-bold text-yellow-400">A</span>
  }

  return (
    <PanelShell title="Camera" icon={<Camera className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-gray-800 to-gray-900" onClose={onClose}>
      <div className="flex flex-col -m-3 sm:-m-4 md:-m-5">

        {/* ── Top Toolbar ── */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-900/80 border-b border-white/5">
          <div className="flex items-center gap-3">
            <button onClick={cycleFlash} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              {flashIcon()}
            </button>
            <button
              onClick={() => setTimer(timer === 0 ? 3 : timer === 3 ? 10 : 0)}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${timer > 0 ? 'bg-amber-500/30 text-amber-400' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}
            >
              <span className="text-[10px] font-bold">{timer > 0 ? `${timer}s` : <Timer className="w-3.5 h-3.5" />}</span>
            </button>
            <button
              onClick={() => setHdr(!hdr)}
              className={`px-2 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${hdr ? 'bg-yellow-500/30 text-yellow-400' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}
            >
              HDR
            </button>
          </div>

          <div className="flex items-center gap-1 text-white/60 text-[10px]">
            <Aperture className="w-3 h-3" />
            <span>f/1.8</span>
            <span className="mx-1">•</span>
            <span>50mm</span>
            <span className="mx-1">•</span>
            <span>ISO 100</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${showGrid ? 'bg-lime-500/30 text-lime-400' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>
            <button className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors text-white/60">
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ── Viewfinder ── */}
        <div
          ref={viewfinderRef}
          onClick={handleViewfinderTap}
          className="relative w-full aspect-[4/3] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 cursor-crosshair overflow-hidden select-none"
        >
          {/* Simulated camera feed - dark with subtle noise */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,35,40,0.8)_0%,rgba(15,18,22,0.95)_70%,rgba(5,5,8,1)_100%)]" />

          {/* Subtle scene simulation */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-gray-700/30 to-transparent" />
            <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-white/10" />
            <div className="absolute top-1/3 right-1/3 w-1.5 h-1.5 rounded-full bg-white/8" />
            <div className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full bg-white/5" />
          </div>

          {/* Camera vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.4)_100%)]" />

          {/* Grid overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none">
              {/* Rule of thirds - vertical */}
              <div className="absolute top-0 bottom-0 left-1/3 w-px bg-white/15" />
              <div className="absolute top-0 bottom-0 right-1/3 w-px bg-white/15" />
              {/* Rule of thirds - horizontal */}
              <div className="absolute left-0 right-0 top-1/3 h-px bg-white/15" />
              <div className="absolute left-0 right-0 bottom-1/3 h-px bg-white/15" />
              {/* Center crosshair */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="w-8 h-8 relative">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-2.5 bg-white/25" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-2.5 bg-white/25" />
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-px w-2.5 bg-white/25" />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 h-px w-2.5 bg-white/25" />
                </div>
              </div>
            </div>
          )}

          {/* Focus point */}
          <AnimatePresence>
            {focusPoint && (
              <motion.div
                initial={{ opacity: 0, scale: 1.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="absolute pointer-events-none"
                style={{ left: `${focusPoint.x}%`, top: `${focusPoint.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <div className="w-16 h-16 border-2 border-yellow-400/80 rounded-sm">
                  <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-yellow-400 -translate-x-0.5 -translate-y-0.5" />
                  <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-yellow-400 translate-x-0.5 -translate-y-0.5" />
                  <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-yellow-400 -translate-x-0.5 translate-y-0.5" />
                  <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-yellow-400 translate-x-0.5 translate-y-0.5" />
                </div>
                {/* Exposure slider */}
                <div className="absolute -right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                  <div className="w-0.5 h-12 bg-yellow-400/30 rounded-full relative">
                    <motion.div
                      initial={{ top: '50%' }}
                      animate={{ top: `${50 - exposure * 10}%` }}
                      className="absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-lg"
                      style={{ top: `${50 - exposure * 10}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Capture flash animation */}
          <AnimatePresence>
            {capturing && (
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-white pointer-events-none z-20"
              />
            )}
          </AnimatePresence>

          {/* Recording indicator */}
          {recording && (
            <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/90 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-300" />
                </span>
                <span className="text-white text-[11px] font-bold tabular-nums">{formatRecordTime(recordTime)}</span>
              </div>
            </div>
          )}

          {/* Zoom indicator */}
          {zoom !== 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
              <div className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-[11px] font-bold tabular-nums">
                {zoom.toFixed(1)}x
              </div>
            </div>
          )}

          {/* Camera info overlay */}
          <div className="absolute top-3 right-3 z-10">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/40 backdrop-blur-sm">
              <Circle className="w-2 h-2 text-lime-400 fill-lime-400" />
              <span className="text-white/70 text-[9px] font-medium">LIVE</span>
            </div>
          </div>

          {/* Bottom gradient for readability */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
        </div>

        {/* ── Zoom Slider ── */}
        <div className="flex items-center justify-center gap-3 px-6 py-3 bg-gray-900/60">
          <button
            onClick={() => setZoom(Math.max(0.5, zoom - 0.5))}
            className="text-white/50 text-[10px] font-bold hover:text-white/80 transition-colors"
          >
            .5x
          </button>
          <div className="flex-1 max-w-[200px] relative h-6 flex items-center">
            <div className="w-full h-1 rounded-full bg-white/10 relative">
              {/* Zoom stops */}
              {[0, 25, 50, 75, 100].map(pct => (
                <div key={pct} className="absolute top-1/2 -translate-y-1/2 w-1 h-3 bg-white/20 rounded-full" style={{ left: `${pct}%`, transform: `translateX(-50%) translateY(-50%)` }} />
              ))}
              {/* Active fill */}
              <div
                className="absolute top-0 left-0 h-full rounded-full bg-lime-400/40 transition-all duration-150"
                style={{ width: `${((zoom - 0.5) / 9.5) * 100}%` }}
              />
              {/* Thumb */}
              <motion.div
                className="absolute top-1/2 w-4 h-4 rounded-full bg-white shadow-lg shadow-black/30 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                style={{ left: `${((zoom - 0.5) / 9.5) * 100}%`, transform: 'translateX(-50%) translateY(-50%)' }}
                whileTap={{ scale: 1.2 }}
              />
            </div>
          </div>
          <button
            onClick={() => setZoom(Math.min(10, zoom + 0.5))}
            className="text-white/50 text-[10px] font-bold hover:text-white/80 transition-colors"
          >
            10x
          </button>
        </div>

        {/* ── Mode Selector ── */}
        <div className="flex items-center justify-center gap-1 py-2 bg-gray-900/40">
          {modes.map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); if (m !== 'Video') setRecording(false) }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
                mode === m
                  ? 'bg-lime-500/20 text-lime-400 border border-lime-500/30'
                  : 'text-white/50 hover:text-white/80 border border-transparent'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* ── Bottom Controls ── */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-900/80 border-t border-white/5">

          {/* Gallery thumbnail */}
          <button className="w-11 h-11 rounded-xl overflow-hidden border-2 border-white/20 hover:border-white/40 transition-colors shadow-lg">
            <div className={`w-full h-full bg-gradient-to-br ${galleryPhotos[0].color} flex items-center justify-center`}>
              <ImageIcon className="w-4 h-4 text-white/60" />
            </div>
          </button>

          {/* Shutter button */}
          <div className="flex items-center justify-center">
            {mode === 'Video' ? (
              <motion.button
                onClick={handleCapture}
                whileTap={{ scale: 0.9 }}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                  recording
                    ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/40'
                    : 'border-4 border-red-500 hover:border-red-400'
                }`}
              >
                {recording ? (
                  <div className="w-6 h-6 rounded-sm bg-white" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-red-500" />
                )}
              </motion.button>
            ) : (
              <motion.button
                onClick={handleCapture}
                whileTap={{ scale: 0.85 }}
                className="w-16 h-16 rounded-full border-[4px] border-white/80 hover:border-white flex items-center justify-center shadow-lg shadow-black/30 transition-colors"
              >
                <div className="w-12 h-12 rounded-full bg-white hover:bg-gray-100 transition-colors" />
              </motion.button>
            )}
          </div>

          {/* Switch camera */}
          <button
            onClick={() => setFacing(facing === 'back' ? 'front' : 'back')}
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors border border-white/10"
          >
            <motion.div
              key={facing}
              initial={{ rotateY: 90 }}
              animate={{ rotateY: 0 }}
              transition={{ duration: 0.3 }}
            >
              <SwitchCamera className="w-5 h-5 text-white/70" />
            </motion.div>
          </button>
        </div>

        {/* ── Gallery Strip ── */}
        <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-900/60 border-t border-white/5">
          <span className="text-[10px] text-white/30 font-medium mr-1">Recent</span>
          {galleryPhotos.map((photo, i) => (
            <button key={photo.id} className="w-10 h-10 rounded-lg overflow-hidden border border-white/10 hover:border-white/30 transition-colors shrink-0">
              <div className={`w-full h-full bg-gradient-to-br ${photo.color} flex items-center justify-center`}>
                <ImageIcon className="w-3.5 h-3.5 text-white/50" />
              </div>
            </button>
          ))}
          <button className="w-10 h-10 rounded-lg border border-dashed border-white/10 flex items-center justify-center hover:border-white/20 transition-colors shrink-0">
            <span className="text-white/20 text-lg font-light">+</span>
          </button>
        </div>
      </div>
    </PanelShell>
  )
}
