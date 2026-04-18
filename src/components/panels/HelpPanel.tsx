'use client'

import PanelShell from './PanelShell'
import { HelpCircle, MessageCircle, Book, ExternalLink, Mail, Shield } from 'lucide-react'

interface Props { onClose: () => void }

const helpTopics = [
  { icon: <Book className="w-5 h-5 text-blue-500" />, title: 'Getting Started', desc: 'Learn how to connect your first device' },
  { icon: <MessageCircle className="w-5 h-5 text-green-500" />, title: 'Chat Support', desc: 'Talk to our support team' },
  { icon: <Shield className="w-5 h-5 text-amber-500" />, title: 'Privacy & Security', desc: 'How your data is protected' },
  { icon: <ExternalLink className="w-5 h-5 text-purple-500" />, title: 'Community Forum', desc: 'Join the DroidControl community' },
  { icon: <Mail className="w-5 h-5 text-rose-500" />, title: 'Email Support', desc: 'support@droidcontrol.app' },
]

export default function HelpPanel({ onClose }: Props) {
  return (
    <PanelShell title="Help" icon={<HelpCircle className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-yellow-500 to-yellow-600" onClose={onClose}>
      <div className="space-y-2">
        {helpTopics.map((topic, i) => (
          <button key={i} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left border border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
              {topic.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{topic.title}</p>
              <p className="text-[11px] text-gray-500">{topic.desc}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="mt-4 p-3 rounded-xl bg-yellow-50 border border-yellow-100 text-center">
        <p className="text-xs text-yellow-700 font-medium">DroidControl v2.1.0</p>
        <p className="text-[10px] text-yellow-600">© 2024 DroidControl. All rights reserved.</p>
      </div>
    </PanelShell>
  )
}
