'use client'

import { useEffect, useState } from 'react'
import { Plus, Calendar, CheckCircle2, Circle, AlertCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PRIORITY_LABELS, PRIORITY_BADGE, type TaskPriority, type TaskStatus } from '@/types/database'
import { createClient } from '@/lib/supabase/client'

const PRIORITY_DOT: Record<TaskPriority, string> = {
  high: 'bg-red-400',
  medium: 'bg-yellow-400',
  low: 'bg-gray-300',
}

export function TasksTab({ clientId }: { clientId: string }) {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' as TaskPriority, due_date: '' })

  useEffect(() => {
    const fetchTasks = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
      if (data) setTasks(data)
      setLoading(false)
    }

    fetchTasks()

    const supabase = createClient()
    const subscription = supabase
      .channel(`tasks_${clientId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `client_id=eq.${clientId}` }, () => {
        fetchTasks()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [clientId])

  async function toggleStatus(id: string, currentStatus: TaskStatus) {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed'
    // Update locally first for snappiness (optimistic update)
    setTasks(prev => prev.map(t => t.id !== id ? t : { ...t, status: newStatus }))

    const supabase = createClient()
    await supabase.from('tasks').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', id)
  }

  async function addTask() {
    if (!form.title.trim()) return
    setIsSubmitting(true)
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()
    let creatorName = 'Εταίρος'
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user.id).single()
      if (profile) creatorName = profile.display_name
    }

    const { error } = await supabase.from('tasks').insert({
      client_id: clientId,
      title: form.title,
      description: form.description || null,
      priority: form.priority,
      status: 'pending',
      due_date: form.due_date || null,
      created_by: creatorName,
    })

    if (!error) {
      setForm({ title: '', description: '', priority: 'medium', due_date: '' })
      setOpen(false)
    }
    setIsSubmitting(false)
  }

  const pending = tasks.filter(t => t.status !== 'completed')
  const done = tasks.filter(t => t.status === 'completed')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{pending.length} εκκρεμή · {done.length} ολοκληρωμένα</p>
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 bg-gray-900 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Νέο Task
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && <div className="p-8 text-center text-sm text-gray-400">Φόρτωση tasks...</div>}
        
        {!loading && tasks.length === 0 && (
          <div className="p-8 text-center text-sm text-gray-400">Δεν υπάρχουν tasks ακόμα.</div>
        )}

        {!loading && pending.map(task => <TaskRow key={task.id} task={task} onToggle={(id) => toggleStatus(id, task.status)} />)}

        {!loading && done.length > 0 && (
          <>
            <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50 border-t border-gray-100">
              Ολοκληρωμένα
            </div>
            {done.map(task => <TaskRow key={task.id} task={task} onToggle={(id) => toggleStatus(id, task.status)} />)}
          </>
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Νέο Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Τίτλος *</label>
              <input
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Τι πρέπει να γίνει..."
                className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Σημειώσεις</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Επιπλέον λεπτομέρειες..."
                rows={2}
                className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Προτεραιότητα</label>
                <select
                  value={form.priority}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value as TaskPriority }))}
                  className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 transition-all"
                >
                  {(['high', 'medium', 'low'] as TaskPriority[]).map(p => (
                    <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Προθεσμία</label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
                  className="w-full text-sm border border-gray-200 rounded-xl p-3 outline-none focus:border-blue-400 transition-all"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Ακύρωση</button>
              <button 
                onClick={addTask} 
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

function TaskRow({ task, onToggle }: { task: { id: string; title: string; description: string; priority: TaskPriority; status: TaskStatus; due_date: string | null }, onToggle: (id: string) => void }) {
  const done = task.status === 'completed'
  const overdue = task.due_date && new Date(task.due_date) < new Date() && !done

  return (
    <div className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors ${done ? 'opacity-60' : ''}`}>
      <button onClick={() => onToggle(task.id)} className="mt-0.5 shrink-0 transition-colors">
        {done
          ? <CheckCircle2 className="w-5 h-5 text-green-500" />
          : <Circle className="w-5 h-5 text-gray-300 hover:text-gray-400" />
        }
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-sm font-medium ${done ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase ${PRIORITY_BADGE[task.priority]}`}>
            {PRIORITY_LABELS[task.priority]}
          </span>
        </div>
        {task.description && <p className="text-xs text-gray-400 mt-0.5 truncate">{task.description}</p>}
      </div>
      {task.due_date && (
        <div className={`flex items-center gap-1 text-xs shrink-0 ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
          {overdue && <AlertCircle className="w-3 h-3" />}
          <Calendar className="w-3 h-3" />
          {new Date(task.due_date).toLocaleDateString('el-GR', { day: 'numeric', month: 'short' })}
        </div>
      )}
    </div>
  )
}
