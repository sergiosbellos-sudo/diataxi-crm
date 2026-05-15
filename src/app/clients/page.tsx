'use client'

import { useEffect, useState, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, MoreHorizontal, UserPlus, Loader2, X } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { STATUS_LABELS, STATUS_DOT, type ClientStatus, type ClientType } from '@/types/database'

type ClientRow = {
  id: string
  full_name: string
  property_address: string | null
  phone: string | null
  client_type: ClientType
  status: ClientStatus
  updated_at: string
}

function ClientsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const typeFilter = searchParams.get('type') as ClientType | null

  const [clients, setClients] = useState<ClientRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const fetchClients = async () => {
    const supabase = createClient()
    let query = supabase.from('clients').select('*')
    
    if (typeFilter) {
      query = query.eq('client_type', typeFilter)
    }

    const { data } = await query.order('updated_at', { ascending: false })

    if (data) {
      setClients(data as ClientRow[])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchClients()

    const supabase = createClient()
    const subscription = supabase
      .channel('clients_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => {
        fetchClients()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [typeFilter])

  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      const matchesSearch = c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (c.phone && c.phone.includes(searchQuery))
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [clients, searchQuery, statusFilter])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {typeFilter === 'anakainizw_2026' ? 'Πελάτες Ανακαινίζω 2026' : 'Πελάτες'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Διαχείριση πελατολογίου και leads</p>
        </div>
        <Link href="/clients/new" className="bg-gray-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 flex items-center gap-2 active:scale-95">
          <UserPlus className="w-4 h-4" />
          Νέος Πελάτης
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Filters bar */}
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50/50">
          <div className="flex items-center gap-2 max-w-sm w-full relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3" />
            <input 
              type="text" 
              placeholder="Αναζήτηση με όνομα ή τηλέφωνο..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all bg-white"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 text-gray-400 hover:text-gray-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-4 py-2 outline-none focus:border-blue-400 transition-all bg-white font-medium text-gray-600"
            >
              <option value="all">Όλες οι καταστάσεις</option>
              {Object.entries(STATUS_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
            {typeFilter && (
              <Link href="/clients" className="p-2 text-gray-400 hover:text-red-500 transition-colors" title="Καθαρισμός τύπου">
                <X className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              Φόρτωση...
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="p-12 text-center text-gray-400 italic">
              Δεν βρέθηκαν πελάτες.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] text-gray-400 uppercase font-bold tracking-widest bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Ονοματεπώνυμο</th>
                  <th className="px-6 py-4">Τηλέφωνο</th>
                  <th className="px-6 py-4">Τύπος</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Τελευταία Ενημέρωση</th>
                  <th className="px-6 py-4 text-right">Ενέργειες</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredClients.map((client) => (
                  <tr 
                    key={client.id} 
                    className="hover:bg-blue-50/30 transition-colors cursor-pointer group"
                    onClick={() => router.push(`/clients/${client.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{client.full_name}</div>
                      <div className="text-xs text-gray-400 mt-0.5 truncate max-w-[200px]">{client.property_address || 'Χωρίς διεύθυνση'}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{client.phone || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        client.client_type === 'anakainizw_2026' ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'
                      }`}>
                        {client.client_type === 'anakainizw_2026' ? 'Ανακαινίζω' : 'Κανονικός'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[client.status]}`} />
                        <span className="font-medium text-gray-700">{STATUS_LABELS[client.status]}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {new Date(client.updated_at).toLocaleDateString('el-GR')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 hover:bg-white rounded-lg transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-gray-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ClientsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 gap-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm font-medium">Φόρτωση σελίδας...</p>
      </div>
    }>
      <ClientsContent />
    </Suspense>
  )
}
