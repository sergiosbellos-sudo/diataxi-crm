'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, Loader2, Calendar, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    async function fetchNotifications() {
      const supabase = createClient()
      
      // Fetch tasks due today or overdue
      const today = new Date().toISOString().split('T')[0]
      const { data: tasks } = await supabase
        .from('tasks')
        .select('*, client:clients(full_name)')
        .neq('status', 'completed')
        .lte('due_date', today)
        .order('due_date', { ascending: true })

      if (tasks) {
        const mapped = tasks.map(t => ({
          id: t.id,
          type: 'task',
          title: t.title,
          description: t.client?.full_name,
          date: t.due_date,
          icon: <Calendar className="w-4 h-4 text-orange-500" />,
          link: t.client_id ? `/clients/${t.client_id}` : '/tasks'
        }))
        setNotifications(mapped)
      }
      setLoading(false)
    }

    if (isOpen) {
      fetchNotifications()
    }
  }, [isOpen])

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:text-gray-700 bg-white/50 backdrop-blur-sm rounded-full border border-white/60 shadow-sm transition-all hover:bg-white"
      >
        <Bell className="w-5 h-5" />
        {notifications.length > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-4 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Ειδοποιήσεις</h3>
            <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-bold">{notifications.length} Νέες</span>
          </div>

          <div className="max-h-[350px] overflow-y-auto">
            {loading ? (
              <div className="p-8 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm text-gray-400">Όλα καθαρά!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {notifications.map(n => (
                  <Link 
                    key={n.id} 
                    href={n.link}
                    onClick={() => setIsOpen(false)}
                    className="block p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                        {n.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-gray-900 truncate">{n.title}</div>
                        <div className="text-xs text-gray-500 truncate">{n.description}</div>
                        <div className="text-[10px] text-red-500 font-bold mt-1 uppercase tracking-wider">Λήξη: {new Date(n.date).toLocaleDateString('el-GR')}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 bg-gray-50 text-center border-t border-gray-100">
            <button className="text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors uppercase tracking-widest">
              Σήμανση όλων ως αναγνωσμένα
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
