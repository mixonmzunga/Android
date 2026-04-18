'use client'

import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { MessageSquare, Send, Search, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Message {
  id: string
  contactId: string
  text: string
  type: string
  read: boolean
  createdAt: string
  contact: { id: string; name: string; phone: string } | null
}

interface Props { onClose: () => void }

export default function MessagesPanel({ onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedContact, setSelectedContact] = useState<string | null>(null)
  const [newMsg, setNewMsg] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/messages')
      .then(r => r.json())
      .then(data => { setMessages(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // Group by contact
  const contacts = messages.reduce((acc, m) => {
    const id = m.contactId
    if (!acc[id]) acc[id] = { contact: m.contact, messages: [] }
    acc[id].messages.push(m)
    return acc
  }, {} as Record<string, { contact: Message['contact']; messages: Message[] }>)

  const contactList = Object.entries(contacts).filter(([, v]) =>
    !search || v.contact?.name.toLowerCase().includes(search.toLowerCase())
  )

  const currentMessages = selectedContact ? contacts[selectedContact]?.messages || [] : []
  const unreadCount = messages.filter(m => !m.read).length

  const handleSend = async () => {
    if (!newMsg.trim() || !selectedContact) return
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contactId: selectedContact, text: newMsg, type: 'sent' }),
    })
    const msg = await res.json()
    setMessages(prev => [...prev, { ...msg, contact: contacts[selectedContact]?.contact || null }])
    setNewMsg('')
  }

  return (
    <PanelShell title="Messages" icon={<MessageSquare className="w-4 h-4 text-white" />} color="bg-gradient-to-r from-blue-500 to-blue-600" onClose={onClose}>
      <div className="flex gap-2 sm:gap-3 md:gap-4 h-[40vh] sm:h-[45vh] md:h-[50vh]">
        {/* Contact List */}
        <div className="w-40 sm:w-48 md:w-56 shrink-0 border-r border-gray-100 pr-2 sm:pr-3">
          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-7 sm:pl-8 h-7 sm:h-8 text-[10px] sm:text-xs" />
          </div>
          <div className="flex items-center gap-1.5 mb-3 px-1">
            <span className="text-[10px] sm:text-xs font-semibold text-gray-700">Chats</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-500 text-white rounded-full">{unreadCount}</span>
            )}
          </div>
          <ScrollArea className="h-[calc(100%-70px)]">
            <div className="space-y-0.5">
              {contactList.map(([id, { contact, messages: msgs }]) => {
                const last = msgs[msgs.length - 1]
                const unread = msgs.filter(m => !m.read).length
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedContact(id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors ${selectedContact === id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-gray-800 truncate">{contact?.name || 'Unknown'}</span>
                          {unread > 0 && <span className="w-4 h-4 flex items-center justify-center text-[9px] font-bold bg-blue-500 text-white rounded-full">{unread}</span>}
                        </div>
                        <p className="text-[10px] text-gray-500 truncate">{last?.text}</p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedContact ? (
            <>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-sm font-semibold text-gray-800">{contacts[selectedContact]?.contact?.name}</span>
              </div>
              <ScrollArea className="flex-1">
                <div className="space-y-2">
                  {currentMessages.map(m => (
                    <div key={m.id} className={`flex ${m.type === 'sent' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] px-3 py-1.5 rounded-xl text-xs ${m.type === 'sent' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="flex items-center gap-2 mt-3 pt-2 border-t border-gray-100">
                <Input
                  placeholder="Type a message..."
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  className="flex-1 h-8 text-xs"
                />
                <Button onClick={handleSend} size="sm" className="h-8 px-3">
                  <Send className="w-3.5 h-3.5" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Select a conversation to start messaging
            </div>
          )}
        </div>
      </div>
    </PanelShell>
  )
}
