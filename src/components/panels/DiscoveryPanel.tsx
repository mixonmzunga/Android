'use client'

import PanelShell from './PanelShell'
import { Compass, Globe, Zap, Star, TrendingUp } from 'lucide-react'

interface Props { onClose: () => void }

const discoveries = [
  { title: 'AirDroid Web', desc: 'Access your phone from any browser', icon: <Globe className="w-5 h-5 text-blue-500" />, tag: 'Popular' },
  { title: 'Quick Transfer', desc: 'Transfer files between devices instantly', icon: <Zap className="w-5 h-5 text-amber-500" />, tag: 'New' },
  { title: 'App Insights', desc: 'Monitor app usage and battery drain', icon: <TrendingUp className="w-5 h-5 text-emerald-500" />, tag: 'Trending' },
  { title: 'Premium Features', desc: 'Unlock advanced remote control tools', icon: <Star className="w-5 h-5 text-violet-500" />, tag: 'Pro' },
]

export default function DiscoveryPanel({ onClose }: Props) {
  return (
    <PanelShell title="Discovery" icon={<Compass className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-purple-500 to-purple-600" onClose={onClose}>
      <div className="space-y-3">
        {discoveries.map((d, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
              {d.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium text-gray-800">{d.title}</p>
                <span className="px-1.5 py-0.5 text-[8px] font-bold bg-purple-100 text-purple-600 rounded">{d.tag}</span>
              </div>
              <p className="text-[11px] text-gray-500">{d.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </PanelShell>
  )
}
