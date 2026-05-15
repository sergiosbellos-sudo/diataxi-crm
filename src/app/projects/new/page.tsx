'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Save, FolderOpen, User, Euro, Calendar, AlignLeft, Briefcase } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

function NewProjectContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preSelectedClientId = searchParams.get('clientId')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [clients, setClients] = useState<any[]>([])
  const [loadingClients, setLoadingClients] = useState(true)

  const [form, setForm] = useState({
    client_id: preSelectedClientId || '',
    name: '',
    description: '',
    project_type: 'anakainisi',
    quote_amount: '',
    start_date: '',
    estimated_end_date: '',
    assigned_to: 'Σέργιος'
  })

  useEffect(() => {
    async function fetchClients() {
      const supabase = createClient()
      const { data } = await supabase.from('clients').select('id, full_name').order('full_name')
      if (data) setClients(data)
      setLoadingClients(false)
    }
    fetchClients()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.client_id) {
      setErrorMsg('Παρακαλώ επιλέξτε πελάτη.')
      return
    }
    setIsSubmitting(true)
    setErrorMsg('')
    
    const supabase = createClient()

    const { data, error } = await supabase.from('projects').insert({
      client_id: form.client_id,
      name: form.name,
      description: form.description || null,
      project_type: form.project_type,
      status: 'planning',
      quote_amount: form.quote_amount ? Number(form.quote_amount) : 0,
      start_date: form.start_date || null,
      estimated_end_date: form.estimated_end_date || null,
      assigned_to: form.assigned_to
    }).select().single()

    if (error) {
      console.error(error)
      setErrorMsg('Υπήρξε σφάλμα κατά την αποθήκευση. Δοκιμάστε ξανά.')
      setIsSubmitting(false)
      return
    }

    router.push(`/clients/${form.client_id}`)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link 
        href={form.client_id ? `/clients/${form.client_id}` : '/clients'} 
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Επιστροφή
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">Νέο Έργο</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 space-y-6">
            {/* Client Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <User className="w-3.5 h-3.5" />
                Πελάτης *
              </label>
              <select
                value={form.client_id}
                onChange={e => setForm({ ...form, client_id: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
                disabled={loadingClients}
                required
              >
                <option value="">Επιλέξτε πελάτη...</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.full_name}</option>
                ))}
              </select>
            </div>

            {/* Project Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5" />
                Όνομα Έργου *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="π.χ. Ανακαίνιση 3αρι Κυψέλη"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Project Type */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <FolderOpen className="w-3.5 h-3.5" />
                  Τύπος Έργου
                </label>
                <select
                  value={form.project_type}
                  onChange={e => setForm({ ...form, project_type: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
                >
                  <option value="anakainisi">Ανακαίνιση</option>
                  <option value="topografiko">Τοπογραφικό</option>
                  <option value="adeia">Άδεια</option>
                  <option value="other">Άλλο</option>
                </select>
              </div>

              {/* Quote Amount */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <Euro className="w-3.5 h-3.5" />
                  Ποσό Προσφοράς (€)
                </label>
                <input
                  type="number"
                  value={form.quote_amount}
                  onChange={e => setForm({ ...form, quote_amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Start Date */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Ημερομηνία Έναρξης
                </label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={e => setForm({ ...form, start_date: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
                />
              </div>

              {/* Estimated End Date */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Εκτιμώμενη Λήξη
                </label>
                <input
                  type="date"
                  value={form.estimated_end_date}
                  onChange={e => setForm({ ...form, estimated_end_date: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <AlignLeft className="w-3.5 h-3.5" />
                Περιγραφή / Σημειώσεις
              </label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Λεπτομέρειες για το έργο..."
                rows={4}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all resize-none"
              />
            </div>
          </div>

          <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
            >
              Ακύρωση
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gray-900 text-white px-8 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Αποθήκευση...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Δημιουργία Έργου
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-gray-500">Φόρτωση...</div>}>
      <NewProjectContent />
    </Suspense>
  )
}
