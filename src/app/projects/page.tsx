'use client'

import { useEffect, useState } from 'react'
import { Search, Filter, MoreHorizontal, ArrowUpRight, ArrowDownRight, Loader2, FolderOpen } from "lucide-react"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const PROJECT_STATUS: Record<string, { label: string; cls: string }> = {
  planning: { label: 'Σχεδιασμός', cls: 'bg-gray-50 text-gray-600' },
  active: { label: 'Ενεργό', cls: 'bg-blue-50 text-blue-700' },
  paused: { label: 'Παύση', cls: 'bg-yellow-50 text-yellow-700' },
  completed: { label: 'Ολοκληρώθηκε', cls: 'bg-green-50 text-green-700' },
  cancelled: { label: 'Ακυρώθηκε', cls: 'bg-red-50 text-red-600' },
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    async function fetchProjects() {
      const supabase = createClient()
      
      // Fetch projects with client names
      const { data: projs } = await supabase
        .from('projects')
        .select('*, client:clients(full_name)')
        .order('created_at', { ascending: false })

      if (projs) {
        // Fetch all transactions to calculate totals
        const { data: trans } = await supabase
          .from('project_transactions')
          .select('project_id, transaction_type, amount')

        const enriched = projs.map(p => {
          const pTrans = trans?.filter(t => t.project_id === p.id) || []
          const income = pTrans.filter(t => t.transaction_type === 'income').reduce((acc, curr) => acc + Number(curr.amount), 0)
          const expense = pTrans.filter(t => t.transaction_type === 'expense').reduce((acc, curr) => acc + Number(curr.amount), 0)
          return { ...p, income, expense }
        })
        setProjects(enriched)
      }
      setLoading(false)
    }
    fetchProjects()
  }, [])

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.client?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalIncome = projects.reduce((acc, curr) => acc + curr.income, 0)
  const totalExpense = projects.reduce((acc, curr) => acc + curr.expense, 0)
  const netBalance = totalIncome - totalExpense

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 gap-4">
      <Loader2 className="w-8 h-8 animate-spin" />
      <p className="text-sm font-medium">Φόρτωση έργων...</p>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Έργα</h1>
          <p className="text-sm text-gray-500 mt-1">Παρακολούθηση πορείας και οικονομικών</p>
        </div>
        <Link href="/projects/new" className="bg-gray-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 flex items-center gap-2 active:scale-95">
          + Νέο Έργο
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-2 relative overflow-hidden group">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Συνολικά Έσοδα</div>
          <div className="text-2xl font-black text-green-600">
            €{totalIncome.toLocaleString('el-GR')}
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <ArrowUpRight className="w-12 h-12 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-2 relative overflow-hidden group">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Συνολικά Έξοδα</div>
          <div className="text-2xl font-black text-red-600">
            €{totalExpense.toLocaleString('el-GR')}
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <ArrowDownRight className="w-12 h-12 text-red-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-2 relative overflow-hidden group">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Καθαρό Υπόλοιπο (Balance)</div>
          <div className={`text-2xl font-black ${netBalance >= 0 ? 'text-blue-600' : 'text-red-700'}`}>
            €{netBalance.toLocaleString('el-GR')}
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <FolderOpen className="w-12 h-12 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Filters bar */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2 max-w-sm w-full relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3" />
            <input 
              type="text" 
              placeholder="Αναζήτηση έργου ή πελάτη..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all bg-white"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {filteredProjects.length === 0 ? (
            <div className="p-12 text-center text-gray-400 italic">Δεν βρέθηκαν έργα.</div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] text-gray-400 uppercase font-bold tracking-widest bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Όνομα Έργου</th>
                  <th className="px-6 py-4">Πελάτης</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Προσφορά</th>
                  <th className="px-6 py-4 text-right">Εισπράξεις</th>
                  <th className="px-6 py-4 text-right">Ενέργειες</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredProjects.map((p) => {
                  const s = PROJECT_STATUS[p.status] || PROJECT_STATUS.planning
                  return (
                    <tr 
                      key={p.id} 
                      className="hover:bg-blue-50/30 transition-colors cursor-pointer group"
                      onClick={() => router.push(`/projects/${p.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{p.name}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 uppercase font-bold tracking-tighter">
                          Λήξη: {p.estimated_end_date ? new Date(p.estimated_end_date).toLocaleDateString('el-GR') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">{p.client?.full_name}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${s.cls}`}>
                          {s.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900">€{Number(p.quote_amount || 0).toLocaleString('el-GR')}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-green-600">€{p.income.toLocaleString('el-GR')}</div>
                        <div className="text-[10px] text-gray-400">Balance: €{(p.income - p.expense).toLocaleString('el-GR')}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 hover:bg-white rounded-lg transition-colors">
                          <MoreHorizontal className="w-4 h-4 text-gray-400" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
