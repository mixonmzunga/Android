'use client'

import { useState, useEffect, useCallback } from 'react'
import PanelShell from './PanelShell'
import { Users, Star, Search, Phone, Mail } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface Contact {
  id: string
  name: string
  phone: string
  email: string | null
  favorite: boolean
}

interface Props { onClose: () => void }

export default function ContactsPanel({ onClose }: Props) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'all' | 'favorites'>('all')

  // Fetch on mount
  useEffect(() => {
    let cancelled = false
    fetch('/api/contacts')
      .then(r => r.json())
      .then(data => { if (!cancelled) { setContacts(data); setLoading(false) } })
      .catch(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  // Debounced search fetch
  useEffect(() => {
    if (!search) return
    const timer = setTimeout(() => {
      fetch(`/api/contacts?search=${encodeURIComponent(search)}`)
        .then(r => r.json())
        .then(data => setContacts(data))
        .catch(() => {})
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const displayed = tab === 'favorites' ? contacts.filter(c => c.favorite) : contacts

  const initials = (name: string) => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <PanelShell title="Contacts" icon={<Users className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-sky-500 to-sky-600" onClose={onClose}>
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <Input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-8 text-xs" />
      </div>
      <div className="flex gap-1.5 mb-4">
        <button onClick={() => setTab('all')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === 'all' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All ({contacts.length})</button>
        <button onClick={() => setTab('favorites')} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === 'favorites' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Favorites ({contacts.filter(c => c.favorite).length})</button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">Loading...</div>
      ) : displayed.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-gray-400 text-sm">No contacts found</div>
      ) : (
        <div className="space-y-1.5 max-h-[35vh] sm:max-h-[40vh] md:max-h-[45vh] overflow-y-auto">
          {displayed.map(c => (
            <div key={c.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold">{initials(c.name)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-gray-800 truncate">{c.name}</p>
                  {c.favorite && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                </div>
                <p className="text-[10px] text-gray-500">{c.phone}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {c.email && (
                  <button className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                    <Mail className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                )}
                <button className="w-7 h-7 rounded-full bg-green-50 hover:bg-green-100 flex items-center justify-center transition-colors">
                  <Phone className="w-3.5 h-3.5 text-green-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  )
}
