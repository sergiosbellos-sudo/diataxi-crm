'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { FolderOpen, Plus, ArrowUpRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const PROJECT_STATUS: Record<string, { label: string; cls: string }> = {
  planning: { label: 'Σχεδιασμός', cls: 'bg-gray-50 text-gray-600' },
  active: { label: 'Ενεργό', cls: 'bg-blue-50 text-blue-700' },
  paused: { label: 'Παύση', cls: 'bg-yellow-50 text-yellow-700' },
  completed: { label: 'Ολοκληρώθηκε', cls: 'bg-green-50 text-green-700' },
  cancelled: { label: 'Ακυρώθηκε', cls: 'bg-red-50 text-red-600' },
}

export function ProjectsTab({ clientId }: { clientId: string }) {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProjects = async () => {
      const supabase = createClient()
      
      // Fetch projects
      const { data: projs } = await supabase
        .from('projects')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
      
      if (!projs || projs.length === 0) {
        setProjects([])
        setLoading(false)
        return
      }

      // Fetch transactions for these projects to calculate totals
      const projectIds = projs.map(p => p.id)
      const { data: trans } = await supabase
        .from('project_transactions')
        .select('project_id, transaction_type, amount')
        .in('project_id', projectIds)

      const enrichedProjects = projs.map(p => {
        let total_income = 0
        let total_expense = 0
        if (trans) {
          const pTrans = trans.filter(t => t.project_id === p.id)
          total_income = pTrans.filter(t => t.transaction_type === 'income').reduce((acc, curr) => acc + Number(curr.amount), 0)
          total_expense = pTrans.filter(t => t.transaction_type === 'expense').reduce((acc, curr) => acc + Number(curr.amount), 0)
        }
        return {
          ...p,
          total_income,
          total_expense
        }
      })

      setProjects(enrichedProjects)
      setLoading(false)
    }

    fetchProjects()

    const supabase = createClient()
    const subscription = supabase
      .channel(`projects_${clientId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `client_id=eq.${clientId}` }, () => {
        fetchProjects()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_transactions' }, () => {
        // ideally we would filter by project_ids but realtime doesn't support complex IN filters easily
        fetchProjects()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [clientId])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{projects.length} έργα</p>
        <Link
          href={`/projects/new?clientId=${clientId}`}
          className="flex items-center gap-1.5 bg-gray-900 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Νέο Έργο
        </Link>
      </div>

      {loading && <div className="p-8 text-center text-sm text-gray-400">Φόρτωση έργων...</div>}

      {!loading && projects.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <FolderOpen className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-400">Δεν υπάρχουν έργα για αυτόν τον πελάτη.</p>
        </div>
      )}

      {!loading && projects.map(p => {
        const balance = p.total_income - p.total_expense
        const s = PROJECT_STATUS[p.status] ?? PROJECT_STATUS.planning
        return (
          <Link key={p.id} href={`/projects/${p.id}`} className="block">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-blue-100 transition-all group">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors flex items-center gap-1.5">
                    {p.name}
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  {p.estimated_end_date && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      Λήξη: {new Date(p.estimated_end_date).toLocaleDateString('el-GR')}
                    </div>
                  )}
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-md shrink-0 ${s.cls}`}>{s.label}</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-0.5">Προσφορά</div>
                  <div className="text-sm font-bold text-gray-900">€{p.quote_amount.toLocaleString('el-GR')}</div>
                </div>
                <div className="bg-green-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-0.5">Έσοδα</div>
                  <div className="text-sm font-bold text-green-700">€{p.total_income.toLocaleString('el-GR')}</div>
                </div>
                <div className={`rounded-xl p-3 text-center ${balance >= 0 ? 'bg-blue-50' : 'bg-red-50'}`}>
                  <div className="text-xs text-gray-400 mb-0.5">Balance</div>
                  <div className={`text-sm font-bold ${balance >= 0 ? 'text-blue-700' : 'text-red-600'}`}>
                    €{balance.toLocaleString('el-GR')}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
