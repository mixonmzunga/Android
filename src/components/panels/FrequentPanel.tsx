'use client'

import PanelShell from './PanelShell'
import { HardDrive, Smartphone, Download, Upload, RefreshCw, CheckCircle } from 'lucide-react'
import { useState, useEffect } from 'react'

interface Props { onClose: () => void }

export default function FrequentPanel({ onClose }: Props) {
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/activity')
      .then(r => r.json())
      .then(data => { setActivities(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const iconMap: Record<string, React.ReactNode> = {
    install: <Download className="w-4 h-4 text-blue-500" />,
    upload: <Upload className="w-4 h-4 text-emerald-500" />,
    download: <Download className="w-4 h-4 text-amber-500" />,
    sync: <RefreshCw className="w-4 h-4 text-violet-500" />,
    info: <CheckCircle className="w-4 h-4 text-cyan-500" />,
  }

  const statusColors: Record<string, string> = {
    completed: 'text-emerald-600 bg-emerald-50',
    pending: 'text-amber-600 bg-amber-50',
    failed: 'text-red-600 bg-red-50',
  }

  return (
    <PanelShell title="Recent Activity" icon={<HardDrive className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-indigo-500 to-indigo-600" onClose={onClose}>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="space-y-1.5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {activities.map((a: any) => (
            <div key={a.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                {iconMap[a.icon] || <CheckCircle className="w-4 h-4 text-gray-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{a.text}</p>
                <p className="text-[10px] text-gray-400">{new Date(a.createdAt).toLocaleString()}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold ${statusColors[a.status] || 'text-gray-500 bg-gray-50'}`}>
                {a.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
