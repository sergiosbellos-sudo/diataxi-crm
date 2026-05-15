'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Euro, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  FolderOpen, 
  User, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  MoreHorizontal,
  Trash2
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const PROJECT_STATUS: Record<string, { label: string; cls: string; icon: any }> = {
  planning: { label: 'Σχεδιασμός', cls: 'bg-gray-100 text-gray-700', icon: Clock },
  active: { label: 'Ενεργό', cls: 'bg-blue-100 text-blue-700', icon: TrendingUp },
  paused: { label: 'Παύση', cls: 'bg-yellow-100 text-yellow-700', icon: AlertCircle },
  completed: { label: 'Ολοκληρώθηκε', cls: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  cancelled: { label: 'Ακυρώθηκε', cls: 'bg-red-100 text-red-700', icon: Trash2 },
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [project, setProject] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [openAddTrans, setOpenAddTrans] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [transForm, setTransForm] = useState({
    transaction_type: 'income',
    amount: '',
    description: '',
    transaction_date: new Date().toISOString().split('T')[0]
  })

  const fetchProjectData = async () => {
    const supabase = createClient()
    
    // Fetch project with client info
    const { data: proj } = await supabase
      .from('projects')
      .select('*, client:clients(*)')
      .eq('id', id)
      .single()
    
    if (proj) {
      setProject(proj)
      
      // Fetch transactions
      const { data: trans } = await supabase
        .from('project_transactions')
        .select('*')
        .eq('project_id', id)
        .order('transaction_date', { ascending: false })
      
      if (trans) setTransactions(trans)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchProjectData()

    const supabase = createClient()
    const subscription = supabase
      .channel(`project_detail_${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `id=eq.${id}` }, () => {
        fetchProjectData()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_transactions', filter: `project_id=eq.${id}` }, () => {
        fetchProjectData()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [id])

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    const supabase = createClient()

    const { error } = await supabase.from('project_transactions').insert({
      project_id: id,
      transaction_type: transForm.transaction_type,
      amount: Number(transForm.amount),
      description: transForm.description || null,
      transaction_date: transForm.transaction_date,
    })

    if (!error) {
      setTransForm({
        transaction_type: 'income',
        amount: '',
        description: '',
        transaction_date: new Date().toISOString().split('T')[0]
      })
      setOpenAddTrans(false)
      fetchProjectData()
    }
    setIsSubmitting(false)
  }

  if (loading) return <div className="p-12 text-center text-gray-500">Φόρτωση έργου...</div>
  if (!project) return <div className="p-12 text-center text-gray-500">Το έργο δεν βρέθηκε</div>

  const totalIncome = transactions.filter(t => t.transaction_type === 'income').reduce((acc, curr) => acc + Number(curr.amount), 0)
  const totalExpense = transactions.filter(t => t.transaction_type === 'expense').reduce((acc, curr) => acc + Number(curr.amount), 0)
  const balance = totalIncome - totalExpense
  const statusInfo = PROJECT_STATUS[project.status] || PROJECT_STATUS.planning

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link 
          href={`/clients/${project.client_id}`} 
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Επιστροφή στον Πελάτη
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${statusInfo.cls}`}>
              <statusInfo.icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{project.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-gray-500 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  {project.client?.full_name}
                </span>
                <span className="text-gray-300">•</span>
                <span className="text-sm text-gray-500 flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5" />
                  {project.project_type === 'anakainisi' ? 'Ανακαίνιση' : project.project_type}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
              Επεξεργασία
            </button>
            <button 
              onClick={() => setOpenAddTrans(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
            >
              <Plus className="w-4 h-4" />
              Προσθήκη Συναλλαγής
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Προσφορά</p>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-gray-900">€{Number(project.quote_amount || 0).toLocaleString('el-GR')}</h3>
            <Euro className="w-5 h-5 text-gray-300" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-green-500 uppercase tracking-wider mb-2">Έσοδα (Εισπράξεις)</p>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-green-600">€{totalIncome.toLocaleString('el-GR')}</h3>
            <TrendingUp className="w-5 h-5 text-green-200" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2">Έξοδα (Πληρωμές)</p>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-red-600">€{totalExpense.toLocaleString('el-GR')}</h3>
            <TrendingDown className="w-5 h-5 text-red-200" />
          </div>
        </div>
        <div className={`p-6 rounded-2xl border shadow-sm ${balance >= 0 ? 'bg-blue-50 border-blue-100' : 'bg-red-50 border-red-100'}`}>
          <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${balance >= 0 ? 'text-blue-500' : 'text-red-500'}`}>Υπόλοιπο (Balance)</p>
          <div className="flex items-center justify-between">
            <h3 className={`text-2xl font-black ${balance >= 0 ? 'text-blue-700' : 'text-red-700'}`}>€{balance.toLocaleString('el-GR')}</h3>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${balance >= 0 ? 'bg-blue-200/50' : 'bg-red-200/50'}`}>
              <Euro className={`w-4 h-4 ${balance >= 0 ? 'text-blue-700' : 'text-red-700'}`} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transactions List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Ιστορικό Συναλλαγών</h2>
          </div>
          
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Ημερομηνία</th>
                  <th className="px-6 py-4">Περιγραφή</th>
                  <th className="px-6 py-4 text-right">Ποσό</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-gray-400 italic">
                      Δεν υπάρχουν συναλλαγές ακόμα.
                    </td>
                  </tr>
                ) : (
                  transactions.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(t.transaction_date).toLocaleDateString('el-GR')}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-700">
                        {t.description || (t.transaction_type === 'income' ? 'Είσπραξη' : 'Πληρωμή')}
                      </td>
                      <td className={`px-6 py-4 text-right font-black ${t.transaction_type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {t.transaction_type === 'income' ? '+' : '-'} €{Number(t.amount).toLocaleString('el-GR')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Project Details Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Λεπτομέρειες Έργου</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Ημ/νία Έναρξης</span>
                <span className="font-medium text-gray-900">{project.start_date ? new Date(project.start_date).toLocaleDateString('el-GR') : '-'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Εκτιμώμενη Λήξη</span>
                <span className="font-medium text-gray-900">{project.estimated_end_date ? new Date(project.estimated_end_date).toLocaleDateString('el-GR') : '-'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Υπεύθυνος</span>
                <span className="font-medium text-gray-900">{project.assigned_to || '-'}</span>
              </div>
              {project.description && (
                <div className="pt-4 border-t border-gray-50">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Σημειώσεις</span>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{project.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Transaction Dialog */}
      <Dialog open={openAddTrans} onOpenChange={setOpenAddTrans}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle>Προσθήκη Συναλλαγής</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTransaction} className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Τύπος Συναλλαγής</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTransForm({ ...transForm, transaction_type: 'income' })}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-bold transition-all ${
                    transForm.transaction_type === 'income'
                      ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Είσπραξη (+)
                </button>
                <button
                  type="button"
                  onClick={() => setTransForm({ ...transForm, transaction_type: 'expense' })}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-bold transition-all ${
                    transForm.transaction_type === 'expense'
                      ? 'border-red-500 bg-red-50 text-red-700 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <TrendingDown className="w-4 h-4" />
                  Πληρωμή (-)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Ποσό (€) *</label>
                <input
                  type="number"
                  required
                  value={transForm.amount}
                  onChange={e => setTransForm({ ...transForm, amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Ημερομηνία</label>
                <input
                  type="date"
                  required
                  value={transForm.transaction_date}
                  onChange={e => setTransForm({ ...transForm, transaction_date: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Περιγραφή</label>
              <input
                type="text"
                value={transForm.description}
                onChange={e => setTransForm({ ...transForm, description: e.target.value })}
                placeholder="π.χ. Προκαταβολή, Αγορά υλικών..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 transition-all"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setOpenAddTrans(false)}
                className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
              >
                Ακύρωση
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gray-900 text-white px-8 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 disabled:opacity-50"
              >
                {isSubmitting ? 'Αποθήκευση...' : 'Προσθήκη'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
