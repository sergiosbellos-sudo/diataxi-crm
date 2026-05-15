'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, User, FolderOpen, Loader2, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{ clients: any[], projects: any[] }>({ clients: [], projects: [] })
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length < 2) {
        setResults({ clients: [], projects: [] })
        setLoading(false)
        return
      }

      setLoading(true)
      const supabase = createClient()
      
      const [clientRes, projectRes] = await Promise.all([
        supabase.from('clients').select('id, full_name, client_type').ilike('full_name', `%${query}%`).limit(5),
        supabase.from('projects').select('id, name, client_id').ilike('name', `%${query}%`).limit(5)
      ])

      setResults({
        clients: clientRes.data || [],
        projects: projectRes.data || []
      })
      setLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  const navigateTo = (path: string) => {
    router.push(path)
    setIsOpen(false)
    setQuery('')
  }

  return (
    <div className="relative max-w-md w-full hidden md:block" ref={searchRef}>
      <div className="relative">
        <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${loading ? 'text-blue-500' : 'text-gray-400'}`} />
        <input 
          type="text" 
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Αναζήτηση πελατών, έργων..." 
          className="w-full pl-10 pr-10 py-2 text-sm bg-white/50 backdrop-blur-md border border-white/60 rounded-full outline-none focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm"
        />
        {query && (
          <button 
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && (query.length >= 2 || loading) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {loading && results.clients.length === 0 && results.projects.length === 0 ? (
            <div className="p-4 flex items-center justify-center gap-2 text-gray-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Αναζήτηση...
            </div>
          ) : results.clients.length === 0 && results.projects.length === 0 ? (
            <div className="p-4 text-center text-gray-400 text-sm">
              Δεν βρέθηκαν αποτελέσματα για "{query}"
            </div>
          ) : (
            <div className="max-h-[400px] overflow-y-auto">
              {results.clients.length > 0 && (
                <div className="p-2">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Πελάτες</div>
                  {results.clients.map(c => (
                    <button
                      key={c.id}
                      onClick={() => navigateTo(`/clients/${c.id}`)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 transition-colors text-left group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-white shadow-sm shrink-0">
                        <User className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate">{c.full_name}</div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">{c.client_type === 'anakainizw_2026' ? 'Ανακαινίζω' : 'Κανονικός'}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.projects.length > 0 && (
                <div className="p-2 border-t border-gray-50">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Έργα</div>
                  {results.projects.map(p => (
                    <button
                      key={p.id}
                      onClick={() => navigateTo(`/projects/${p.id}`)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-orange-50 transition-colors text-left group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-white shadow-sm shrink-0">
                        <FolderOpen className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate">{p.name}</div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">Project</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
