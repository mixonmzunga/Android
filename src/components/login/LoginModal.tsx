'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import {
  Smartphone, Mail, Lock, Eye, EyeOff, Shield, RefreshCw,
  CheckCircle, Loader2, X, Fingerprint
} from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'

// ── Types ──
interface LoginModalProps {
  onConnect: (deviceInfo: { name: string; model: string; android: string }) => void
  onClose?: () => void
}

type QRStatus = 'scanning' | 'connecting' | 'connected'

interface QRSession {
  sessionId: string
  token: string
  connectUrl: string
  expiresIn: number
}

// ── Google SVG Icon ──
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

// ── Apple SVG Icon ──
function AppleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" fill="#000000"/>
    </svg>
  )
}

// ── Main Component ──
export default function LoginModal({ onConnect, onClose }: LoginModalProps) {
  // QR state
  const [session, setSession] = useState<QRSession | null>(null)
  const [qrLoading, setQrLoading] = useState(true)
  const [qrStatus, setQrStatus] = useState<QRStatus>('scanning')
  const [countdown, setCountdown] = useState(0)
  const [timeDisplay, setTimeDisplay] = useState('')

  // Sign-in state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [signInError, setSignInError] = useState('')
  const [signInLoading, setSignInLoading] = useState(false)
  const [staySignedIn, setStaySignedIn] = useState(false)

  // Refs
  const fetchQrRef = useRef<() => void>(() => {})
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Fetch QR session ──
  const fetchQr = useCallback(async () => {
    setQrLoading(true)
    setQrStatus('scanning')
    try {
      const res = await fetch('/api/connect')
      const data = await res.json()
      if (data.sessionId) {
        setSession({
          sessionId: data.sessionId,
          token: data.token,
          connectUrl: data.connectUrl,
          expiresIn: data.expiresIn,
        })
        setCountdown(data.expiresIn)
      }
    } catch {
      // silently retry
    } finally {
      setQrLoading(false)
    }
  }, [])

  fetchQrRef.current = fetchQr

  // ── Mount: fetch QR ──
  useEffect(() => {
    fetchQrRef.current()
  }, [])

  // ── Countdown timer ──
  useEffect(() => {
    if (!session) return

    setTimeDisplay(`${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')}`)

    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current)
          setTimeDisplay('Expired')
          return 0
        }
        const next = prev - 1
        setTimeDisplay(`${Math.floor(next / 60)}:${String(next % 60).padStart(2, '0')}`)
        return next
      })
    }, 1000)

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [session])

  // ── Auto-refresh on expiry ──
  useEffect(() => {
    if (countdown === 0 && session && qrStatus === 'scanning') {
      fetchQrRef.current()
    }
  }, [countdown, session, qrStatus])

  // ── Poll for connection status (every 5 seconds) ──
  useEffect(() => {
    if (!session || qrStatus !== 'scanning') return

    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch('/api/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: session.sessionId, action: 'check' }),
        })
        const data = await res.json()
        if (data.status === 'connecting') {
          setQrStatus('connecting')
        } else if (data.status === 'connected') {
          setQrStatus('connected')
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
          setTimeout(() => {
            onConnect(data.deviceInfo || { name: 'Samsung Galaxy S24', model: 'SM-S921B', android: '14' })
          }, 1800)
        }
      } catch {
        // silently continue polling
      }
    }, 5000)

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [session, qrStatus, onConnect])

  // ── Cleanup on unmount ──
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [])

  // ── Simulate phone scan ──
  const handleSimulateScan = async () => {
    if (!session) return
    setQrStatus('connecting')
    try {
      await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: session.sessionId, action: 'simulate-connect' }),
      })
    } catch {
      setQrStatus('scanning')
    }
  }

  // ── Sign in ──
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setSignInError('')
    setSignInLoading(true)

    if (!email || !password) {
      setSignInError('Please enter your email and password.')
      setSignInLoading(false)
      return
    }

    try {
      const res = await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sign-in', email, password }),
      })
      const data = await res.json()
      if (data.deviceInfo || data.success) {
        onConnect(data.deviceInfo || { name: 'Personal Device', model: 'Generic Android', android: '13' })
      } else {
        setSignInError(data.error || 'Sign in failed. Please try again.')
      }
    } catch {
      setSignInError('Network error. Please check your connection.')
    } finally {
      setSignInLoading(false)
    }
  }

  // ── Format countdown display ──
  const formatCountdown = (seconds: number) => {
    if (seconds <= 0) return 'Expired'
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 md:p-4"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-md" onClick={onClose} />

      {/* Close button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 z-10 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      )}

      {/* Modal Container */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="relative z-10 w-full max-w-[860px] md:max-w-[920px] max-h-[calc(100vh-1rem)] sm:max-h-[calc(100vh-1.5rem)] md:max-h-[calc(100vh-2rem)] rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
      >
        {/* ════════════════════════════════════════════
            LEFT PANEL — QR Code Section
        ════════════════════════════════════════════ */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="relative w-full md:w-[340px] lg:w-[400px] xl:w-[440px] shrink-0 bg-gradient-to-b from-teal-600 to-cyan-700 flex flex-col items-center py-5 sm:py-6 md:py-8 px-4 sm:px-5 md:px-7 overflow-hidden"
        >
          {/* Decorative circles */}
          <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-white/5" />
          <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-white/5" />
          <div className="absolute top-1/3 -right-10 w-24 h-24 rounded-full bg-white/5" />
          <div className="absolute bottom-1/4 -left-8 w-16 h-16 rounded-full bg-white/5" />

          {/* Logo */}
          <div className="relative flex flex-col items-center mb-3 sm:mb-4 md:mb-6">
            <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-lg mb-1.5 sm:mb-2 md:mb-3">
              <Smartphone className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h1 className="text-white text-base sm:text-lg md:text-xl font-bold tracking-tight">DroidControl</h1>
            <p className="text-teal-100/70 text-[9px] sm:text-[10px] md:text-xs mt-0.5">Android Device Manager</p>
          </div>

          {/* QR Code Container */}
          <div className="relative bg-white rounded-xl p-2 sm:p-2.5 md:p-3 shadow-xl mb-2 sm:mb-3 md:mb-4">
            {/* QR Code or Loading */}
            <div className="relative w-[140px] h-[140px] sm:w-[160px] sm:h-[160px] md:w-[180px] md:h-[180px] lg:w-[200px] lg:h-[200px] flex items-center justify-center">
              {qrLoading ? (
                <div className="flex flex-col items-center gap-2 sm:gap-3">
                  <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-teal-600 animate-spin" />
                  <span className="text-[10px] sm:text-xs text-gray-400">Generating QR...</span>
                </div>
              ) : session ? (
                <>
                  <QRCodeSVG
                    value={session.connectUrl}
                    size={160}
                    className="w-[140px] h-[140px] sm:w-[160px] sm:h-[160px] md:w-[180px] md:h-[180px] lg:w-[200px] lg:h-[200px]"
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0d9488"
                  />

                  {/* Scanning line animation */}
                  {qrStatus === 'scanning' && (
                    <motion.div
                      className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent"
                      initial={{ top: 0 }}
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}

                  {/* Connected overlay */}
                  <AnimatePresence>
                    {qrStatus === 'connected' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 bg-white/90 flex items-center justify-center rounded-sm"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
                        >
                          <CheckCircle className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-teal-500" />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Connecting overlay */}
                  <AnimatePresence>
                    {qrStatus === 'connecting' && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center rounded-sm"
                      >
                        <Loader2 className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 text-teal-500 animate-spin mb-1 sm:mb-2" />
                        <span className="text-[10px] sm:text-xs font-semibold text-teal-700">Connecting...</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                  <Fingerprint className="w-8 h-8 sm:w-10 sm:h-10 text-gray-300" />
                  <span className="text-[10px] sm:text-xs text-gray-400">Failed to generate</span>
                </div>
              )}
            </div>

            {/* Corner brackets */}
            <div className="absolute top-1 left-1 w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 border-t-2 border-l-2 border-teal-500 rounded-tl-md" />
            <div className="absolute top-1 right-1 w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 border-t-2 border-r-2 border-teal-500 rounded-tr-md" />
            <div className="absolute bottom-1 left-1 w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 border-b-2 border-l-2 border-teal-500 rounded-bl-md" />
            <div className="absolute bottom-1 right-1 w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 border-b-2 border-r-2 border-teal-500 rounded-br-md" />
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 md:mb-4">
            <div className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold ${
              countdown <= 10
                ? 'bg-red-500/20 text-red-200'
                : 'bg-white/10 text-white/80'
            }`}>
              {countdown <= 10 && (
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-400" />
                </span>
              )}
              <span>{timeDisplay || formatCountdown(countdown)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4 md:mb-5 w-full max-w-[220px] sm:max-w-[240px]">
            <button
              onClick={() => fetchQr()}
              className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] sm:text-xs font-medium transition-all border border-white/10"
            >
              <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              Refresh
            </button>
            <button
              onClick={handleSimulateScan}
              disabled={qrStatus !== 'scanning' || !session}
              className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] sm:text-xs font-medium transition-all border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Smartphone className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              Simulate Scan
            </button>
          </div>

          {/* 3 Steps - hidden on very small screens */}
          <div className="hidden sm:block w-full max-w-[280px] space-y-2 sm:space-y-2.5 mb-3 sm:mb-5">
            {[
              { num: '1', text: 'Open DroidControl on your phone' },
              { num: '2', text: 'Tap the QR scanner icon' },
              { num: '3', text: 'Scan this code to connect' },
            ].map((step) => (
              <div key={step.num} className="flex items-center gap-2 sm:gap-2.5">
                <div className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0 border border-white/20">
                  <span className="text-white text-[10px] font-bold">{step.num}</span>
                </div>
                <span className="text-white/70 text-[10px] sm:text-xs">{step.text}</span>
              </div>
            ))}
          </div>

          {/* Security Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <Shield className="w-3 h-3 text-teal-200/80" />
            <span className="text-teal-100/60 text-[10px] font-medium">End-to-end Encrypted</span>
          </div>
        </motion.div>

        {/* ════════════════════════════════════════════
            RIGHT PANEL — Sign In Section
        ════════════════════════════════════════════ */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex-1 bg-white flex flex-col py-5 sm:py-6 md:py-8 px-4 sm:px-5 md:px-8 overflow-y-auto"
        >
          {/* Heading */}
          <div className="mb-4 sm:mb-5 md:mb-6">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Welcome back</h2>
            <p className="text-gray-500 text-[10px] sm:text-xs md:text-sm mt-0.5 sm:mt-1">Sign in to manage your Android devices</p>
          </div>

          {/* Sign In Form */}
          <form onSubmit={handleSignIn} className="space-y-3 sm:space-y-3.5 md:space-y-4 mb-3 sm:mb-4 md:mb-5">
            {/* Email Input */}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setSignInError('') }}
                className="w-full h-9 sm:h-10 md:h-11 pl-9 sm:pl-10 pr-4 rounded-lg border border-gray-200 bg-gray-50/50 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 focus:bg-white transition-all"
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setSignInError('') }}
                className="w-full h-9 sm:h-10 md:h-11 pl-9 sm:pl-10 pr-10 sm:pr-11 rounded-lg border border-gray-200 bg-gray-50/50 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {signInError && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -5 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -5 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-red-50 border border-red-100 text-red-600 text-[10px] sm:text-xs font-medium">
                    <X className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    {signInError}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={signInLoading}
              className="w-full h-9 sm:h-10 md:h-11 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white text-xs sm:text-sm font-bold shadow-lg shadow-teal-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 sm:gap-2"
            >
              {signInLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Stay Signed In / Forgot Password */}
          <div className="flex items-center justify-between mb-3 sm:mb-4 md:mb-5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Checkbox
                checked={staySignedIn}
                onCheckedChange={(checked) => setStaySignedIn(checked === true)}
                className="data-[state=checked]:bg-teal-600 data-[state=checked]:border-teal-600"
              />
              <span className="text-[10px] sm:text-xs text-gray-500">Stay signed in</span>
            </div>
            <button className="text-[10px] sm:text-xs text-teal-600 hover:text-teal-700 font-medium transition-colors">
              Forgot password?
            </button>
          </div>

          {/* Divider */}
          <div className="relative mb-3 sm:mb-4 md:mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-[10px] sm:text-xs">
              <span className="px-2 sm:px-3 bg-white text-gray-400">or continue with</span>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="flex gap-2 sm:gap-3 mb-4 sm:mb-5 md:mb-6">
            {/* Google Button */}
            <button
              type="button"
              className="flex-1 h-10 sm:h-11 md:h-12 flex items-center justify-center gap-2 sm:gap-2.5 rounded-lg border-2 border-[#4285F4]/20 bg-[#4285F4]/5 hover:bg-[#4285F4]/10 hover:border-[#4285F4]/30 hover:shadow-md hover:shadow-[#4285F4]/10 transition-all"
            >
              <GoogleIcon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
              <span className="font-bold text-[11px] sm:text-[13px] md:text-[14px] text-[#4285F4]">Google</span>
            </button>

            {/* Apple Button */}
            <button
              type="button"
              className="flex-1 h-10 sm:h-11 md:h-12 flex items-center justify-center gap-2 sm:gap-2.5 rounded-lg border-2 border-black/10 bg-black/[0.03] hover:bg-black/[0.07] hover:border-black/20 hover:shadow-md hover:shadow-black/5 transition-all"
            >
              <AppleIcon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
              <span className="font-bold text-[11px] sm:text-[13px] md:text-[14px] text-black">Apple</span>
            </button>
          </div>

          {/* Create Account Link */}
          <p className="text-center text-[10px] sm:text-xs text-gray-500">
            Don&apos;t have an account?{' '}
            <button className="text-teal-600 hover:text-teal-700 font-semibold transition-colors">
              Create one
            </button>
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
