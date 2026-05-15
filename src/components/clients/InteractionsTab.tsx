'use client'

import { useState } from 'react'
import { Phone, Users, Mail, MessageSquare, Plus, Calendar, ChevronRight } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { InteractionType } from '@/types/database'
import { INTERACTION_LABELS } from '@/types/database'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AIProposalGenerator } from '@/components/shared/AIProposalGenerator'

const TYPE_ICON: Record<InteractionType, JSX.Element> = {
  call: <Phone className="w-4 h-4" />,
  meeting: <Users className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  other: <MessageSquare className="w-4 h-4" />,
}

const TYPE_COLOR: Record<InteractionType, string> = {
  call: 'bg-blue-100 text-blue-600',
  meeting: 'bg-purple-100 text-purple-600',
  email: 'bg-orange-100 text-orange-600',
  other: 'bg-gray-100 text-gray-600',
}

export function InteractionsTab({ clientId }: { clientId: string }) {
  const [interactions, setInteractions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({
    interaction_type: 'call' as InteractionType,
    notes: '',
    promises: '',
    follow_up_date: '',
  })

  useEffect(() => {
    const fetchInteractions = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('interactions')
        .select('*')
        .eq('client_id', clientId)
        .order('interaction_date', { ascending: false })
      
      if (data) setInteractions(data)
      setLoading(false)
    }

    fetchInteractions()

    const supabase = createClient()
    const subscription = supabase
      .channel(`interactions_${clientId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'interactions', filter: `client_id=eq.${clientId}` }, () => {
        fetchInteractions()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [clientId])

  async function addInteraction() {
    if (!form.notes.trim()) return
    setIsSubmitting(true)
    const supabase = createClient()
    
    // Get current user display name
    const { data: { user } } = await supabase.auth.getUser()
    let partnerName = 'Εταίρος'
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user.id).single()
      if (profile) partnerName = profile.display_name
    }

    const { error } = await supabase.from('interactions').insert({
      client_id: clientId,
      interaction_type: form.interaction_type,
      partner_id: partnerName, // storing name for simplicity based on our schema
      notes: form.notes,
      promises: form.promises || null,
      follow_up_date: form.follow_up_date || null,
    })

    if (!error) {
      setForm({ interaction_type: 'call', notes: '', promises: '', follow_up_date: '' })
      setOpen(false)
    }
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{interactions.length} αλληλεπιδράσεις</p>
        <div className="flex items-center gap-2">
          <AIProposalGenerator clientId={clientId} />
          <div className="w-px h-6 bg-gray-200 mx-1" />
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-1.5 bg-gray-900 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Νέα Αλληλεπίδραση
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-3">
        {interactions.map(item => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-start gap-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${TYPE_COLOR[item.interaction_type]}`}>
                {TYPE_ICON[item.interaction_type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-bold text-gray-900">{INTERACTION_LABELS[item.interaction_type]}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(item.interaction_date).toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {' · '}από {item.partner_id || 'Άγνωστος'}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{item.notes}</p>
                {item.promises && (
                  <div className="mt-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                    <span className="text-xs font-bold text-amber-700">Δέσμευση: </span>
                    <span className="text-xs text-amber-800">{item.promises}</span>
                  </div>
                )}
                {item.follow_up_date && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                    <Calendar className="w-3.5 h-3.5" />
                    Follow-up: <span className="font-medium">{new Date(item.follow_up_date).toLocaleDateString('el-GR')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Νέα Αλληλεπίδραση</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Τύπος</label>
              <div className="grid grid-cols-4 gap-2">
                {(['call', 'meeting', 'email', 'other'] as InteractionType[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setForm(f => ({ ...f, interaction_type: t }))}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs font-medium transition-all ${
                      form.interaction_type === t
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className={TYPE_COLOR[t] + ' w-7 h-7 rounded-lg flex items-center justify-center'}>
                      {TYPE_ICON[t]}
                    </span>
                    {INTERACTION_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Σημειώσεις *</label>
              <textarea
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Τι συζητήθηκε..."
                rows={3}
                className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Δεσμεύσεις</label>
              <textarea
                value={form.promises}
                onChange={e => setForm(f => ({ ...f, promises: e.target.value }))}
                placeholder="Τι υποσχέθηκε ο εταίρος..."
                rows={2}
                className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Follow-up Date</label>
              <input
                type="date"
                value={form.follow_up_date}
                onChange={e => setForm(f => ({ ...f, follow_up_date: e.target.value }))}
                className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Ακύρωση
              </button>
              <button
                onClick={addInteraction}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Αποθήκευση...' : 'Αποθήκευση'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
