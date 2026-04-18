import { create } from 'zustand'

// ── Types ──
interface DeviceInfo {
  id: string
  name: string
  model: string
  android: string
  battery?: number
  storageUsed?: number
  storageTotal?: number
  ramUsed?: number
  ramTotal?: number
  networkType?: string
  status?: string
}

interface DeviceStore {
  // Connection state
  connected: boolean
  device: DeviceInfo | null
  accessToken: string | null
  isConnecting: boolean

  // Actions
  connect: (deviceInfo: DeviceInfo, accessToken: string) => void
  disconnect: () => void
  setConnecting: (v: boolean) => void
  updateDeviceStatus: (updates: Partial<DeviceInfo>) => void
}

export const useDeviceStore = create<DeviceStore>((set) => ({
  connected: false,
  device: null,
  accessToken: null,
  isConnecting: false,

  connect: (deviceInfo, accessToken) => {
    set({
      connected: true,
      device: deviceInfo,
      accessToken,
      isConnecting: false,
    })
    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('droidcontrol_device', JSON.stringify(deviceInfo))
      localStorage.setItem('droidcontrol_token', accessToken)
    }
  },

  disconnect: () => {
    set({
      connected: false,
      device: null,
      accessToken: null,
      isConnecting: false,
    })
    if (typeof window !== 'undefined') {
      localStorage.removeItem('droidcontrol_device')
      localStorage.removeItem('droidcontrol_token')
    }
  },

  setConnecting: (v) => set({ isConnecting: v }),

  updateDeviceStatus: (updates) => {
    set((state) => ({
      device: state.device ? { ...state.device, ...updates } : null,
    }))
  },
}))

// ── Hydration helper ──
export function hydrateDeviceStore() {
  if (typeof window === 'undefined') return
  try {
    const deviceJson = localStorage.getItem('droidcontrol_device')
    const token = localStorage.getItem('droidcontrol_token')
    if (deviceJson && token) {
      const deviceInfo = JSON.parse(deviceJson) as DeviceInfo
      useDeviceStore.getState().connect(deviceInfo, token)
    }
  } catch {
    // Ignore parse errors
  }
}
