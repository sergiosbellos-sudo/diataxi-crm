'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Phone, Mail, MapPin, Plus, Pencil } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@/lib/supabase/client'
import { STATUS_LABELS, STATUS_DOT, STATUS_BADGE, type ClientStatus } from '@/types/database'
import { InfoTab } from '@/components/clients/InfoTab'
import { PipelineTab } from '@/components/clients/PipelineTab'
import { InteractionsTab } from '@/components/clients/InteractionsTab'
import { TasksTab } from '@/components/clients/TasksTab'
import { ProjectsTab } from '@/components/clients/ProjectsTab'

export default function ClientDetail() {
  const { id } = useParams()
  const [client, setClient] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [editingStatus, setEditingStatus] = useState(false)

  useEffect(() => {
    const fetchClient = async () => {
      const supabase = createClient()
      const { data } = await supabase.from('clients').select('*').eq('id', id).single()
      if (data) setClient(data)
      setLoading(false)
    }
    fetchClient()

    const supabase = createClient()
    const subscription = supabase
      .channel(`client_${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'clients', filter: `id=eq.${id}` }, (payload) => {
        setClient(payload.new)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [id])

  const updateStatus = async (newStatus: ClientStatus) => {
    const supabase = createClient()
    const { error } = await supabase.from('clients').update({ status: newStatus }).eq('id', id)
    if (!error) {
      setClient((c: any) => ({ ...c, status: newStatus }))
    }
    setEditingStatus(false)
  }

  if (loading) return <div className="max-w-7xl mx-auto p-8 text-center text-gray-500">Φόρτωση...</div>
  if (!client) return <div className="max-w-7xl mx-auto p-8 text-center text-gray-500">Ο πελάτης δεν βρέθηκε</div>

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* Back */}
      <Link href="/clients" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Επιστροφή στη λίστα
      </Link>

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {/* Name + type badge */}
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{client.full_name}</h1>
              <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                client.client_type === 'anakainizw_2026'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-orange-100 text-orange-700'
              }`}>
                {client.client_type === 'anakainizw_2026' ? 'Ανακαινίζω 2026' : 'Κανονικός'}
              </span>

              {/* Status badge — clickable to change */}
              <div className="relative">
                <button
                  onClick={() => setEditingStatus(!editingStatus)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-all hover:opacity-80 ${STATUS_BADGE[client.status]}`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[client.status]}`} />
                  {STATUS_LABELS[client.status]}
                  <Pencil className="w-2.5 h-2.5 opacity-60" />
                </button>
                {editingStatus && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-1 w-48">
                    {(Object.keys(STATUS_LABELS) as ClientStatus[]).map(s => (
                      <button
                        key={s}
                        onClick={() => updateStatus(s)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2"
                      >
                        <div className={`w-2 h-2 rounded-full ${STATUS_DOT[s]}`} />
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Contact info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              {client.phone && (
                <a href={`tel:${client.phone}`} className="flex items-center gap-1.5 hover:text-gray-800 transition-colors">
                  <Phone className="w-4 h-4" /> {client.phone}
                </a>
              )}
              {client.email && (
                <a href={`mailto:${client.email}`} className="flex items-center gap-1.5 hover:text-gray-800 transition-colors">
                  <Mail className="w-4 h-4" /> {client.email}
                </a>
              )}
              {client.property_address && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {client.property_address}
                </span>
              )}
            </div>
          </div>

          {/* Quick action */}
          <a
            href={`tel:${client.phone}`}
            className="flex-shrink-0 flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
          >
            <Phone className="w-4 h-4" />
            Κλήση
          </a>
        </div>
      </div>

      {/* Tabs */}
      {/* Content Layout */}
      <Tabs defaultValue="info" orientation="vertical" className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar Menu */}
        <TabsList className="flex flex-col w-full lg:w-64 shrink-0 bg-transparent p-0 gap-2 border-none">
          <TabsTrigger 
            value="info" 
            className="w-full justify-start px-4 py-3 rounded-xl border border-transparent data-active:bg-white data-active:border-gray-200 data-active:shadow-sm text-sm font-medium text-gray-500 hover:text-gray-900 data-active:text-blue-600 transition-all text-left"
          >
            Πληροφορίες
          </TabsTrigger>
          {client.client_type === 'anakainizw_2026' && (
            <TabsTrigger 
              value="pipeline" 
              className="w-full justify-start px-4 py-3 rounded-xl border border-transparent data-active:bg-white data-active:border-gray-200 data-active:shadow-sm text-sm font-medium text-gray-500 hover:text-gray-900 data-active:text-blue-600 transition-all text-left"
            >
              Pipeline & Έγγραφα
            </TabsTrigger>
          )}
          <TabsTrigger 
            value="interactions" 
            className="w-full justify-start px-4 py-3 rounded-xl border border-transparent data-active:bg-white data-active:border-gray-200 data-active:shadow-sm text-sm font-medium text-gray-500 hover:text-gray-900 data-active:text-blue-600 transition-all text-left"
          >
            Αλληλεπιδράσεις
          </TabsTrigger>
          <TabsTrigger 
            value="tasks" 
            className="w-full justify-start px-4 py-3 rounded-xl border border-transparent data-active:bg-white data-active:border-gray-200 data-active:shadow-sm text-sm font-medium text-gray-500 hover:text-gray-900 data-active:text-blue-600 transition-all text-left"
          >
            Tasks
          </TabsTrigger>
          <TabsTrigger 
            value="projects" 
            className="w-full justify-start px-4 py-3 rounded-xl border border-transparent data-active:bg-white data-active:border-gray-200 data-active:shadow-sm text-sm font-medium text-gray-500 hover:text-gray-900 data-active:text-blue-600 transition-all text-left"
          >
            Έργα
          </TabsTrigger>
        </TabsList>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 w-full">
          <TabsContent value="info" className="mt-0"><InfoTab client={client} /></TabsContent>
          {client.client_type === 'anakainizw_2026' && (
            <TabsContent value="pipeline" className="mt-0"><PipelineTab clientId={client.id} /></TabsContent>
          )}
          <TabsContent value="interactions" className="mt-0"><InteractionsTab clientId={client.id} /></TabsContent>
          <TabsContent value="tasks" className="mt-0"><TasksTab clientId={client.id} /></TabsContent>
          <TabsContent value="projects" className="mt-0"><ProjectsTab clientId={client.id} /></TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
