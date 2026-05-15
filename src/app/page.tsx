'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Users, FolderOpen, Calendar as CalendarIcon, ChevronRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { AIDailyBriefing } from "@/components/dashboard/AIDailyBriefing"
import { createClient } from '@/lib/supabase/client'

export default function Dashboard() {
  const [stats, setStats] = useState({
    anakainizw: 0,
    regular: 0,
    activeProjects: 0,
    pipeline: {
      check: 0,
      taktopoihsh: 0,
      tautotita: 0,
      entaxi: 0
    }
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      const supabase = createClient()
      
      // Fetch Client counts
      const { data: clients } = await supabase.from('clients').select('client_type, status')
      
      // Fetch Project count
      const { count: activeProjects } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')

      // Fetch Recent Interactions
      const { data: interactions } = await supabase
        .from('interactions')
        .select('*, client:clients(full_name)')
        .order('interaction_date', { ascending: false })
        .limit(5)

      if (clients) {
        const anakainizw = clients.filter(c => c.client_type === 'anakainizw_2026').length
        const regular = clients.filter(c => c.client_type === 'regular').length
        
        // This is a simplification, real pipeline steps would be better
        // For now we use the client status as a proxy for the pipeline stage
        const pipeline = {
          check: clients.filter(c => c.status === 'interested' || c.status === 'contacted').length,
          taktopoihsh: clients.filter(c => c.status === 'proposal_sent').length,
          tautotita: clients.filter(c => c.status === 'signed').length,
          entaxi: clients.filter(c => c.status === 'in_progress').length
        }

        setStats({
          anakainizw,
          regular,
          activeProjects: activeProjects || 0,
          pipeline
        })
      }

      if (interactions) {
        setRecentActivity(interactions)
      }

      setLoading(false)
    }

    fetchStats()
  }, [])

  const today = new Date().toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long' })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 gap-4">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm font-medium">Φόρτωση Dashboard...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
      {/* Main Column */}
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Καλημέρα!</h1>
            <p className="text-sm text-gray-500 mt-1">{today}</p>
          </div>
        </div>

        {/* AI Briefing Section */}
        <AIDailyBriefing />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/clients?type=anakainizw_2026">
            <Card className="border-transparent shadow-sm rounded-xl bg-gradient-to-br from-purple-50 to-white hover:shadow-md transition-all cursor-pointer group">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-purple-600/80 uppercase tracking-wider mb-1">Ανακαινίζω 2026</div>
                  <div className="text-3xl font-extrabold text-gray-900 group-hover:text-purple-700 transition-colors">{stats.anakainizw}</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform shadow-inner shadow-purple-200/50">
                  <Users className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/clients?type=regular">
            <Card className="border-transparent shadow-sm rounded-xl bg-gradient-to-br from-orange-50 to-white hover:shadow-md transition-all cursor-pointer group">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-orange-600/80 uppercase tracking-wider mb-1">Κανονικοί Πελάτες</div>
                  <div className="text-3xl font-extrabold text-gray-900 group-hover:text-orange-700 transition-colors">{stats.regular}</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform shadow-inner shadow-orange-200/50">
                  <Users className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/projects">
            <Card className="border-transparent shadow-sm rounded-xl bg-gradient-to-br from-blue-50 to-white hover:shadow-md transition-all cursor-pointer group">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-blue-600/80 uppercase tracking-wider mb-1">Ενεργά Έργα</div>
                  <div className="text-3xl font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">{stats.activeProjects}</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform shadow-inner shadow-blue-200/50">
                  <FolderOpen className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-bold tracking-tight text-gray-800">Pipeline Ανακαινίζω 2026</h2>
          <Card className="border-white shadow-sm rounded-xl bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex gap-4 items-end h-32">
                <Bar label="Έλεγχος" value={stats.pipeline.check} max={stats.anakainizw} color="bg-purple-100" hoverColor="group-hover:bg-purple-200" textCol="text-purple-900" status="interested" />
                <Bar label="Τακτοποίηση" value={stats.pipeline.taktopoihsh} max={stats.anakainizw} color="bg-purple-200" hoverColor="group-hover:bg-purple-300" textCol="text-purple-900" status="proposal_sent" />
                <Bar label="Ταυτότητα" value={stats.pipeline.tautotita} max={stats.anakainizw} color="bg-purple-300" hoverColor="group-hover:bg-purple-400" textCol="text-purple-900" status="signed" />
                <Bar label="Ένταξη" value={stats.pipeline.entaxi} max={stats.anakainizw} color="bg-purple-400" hoverColor="group-hover:bg-purple-500" textCol="text-purple-900" status="in_progress" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Feed */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-gray-800">Πρόσφατη Δραστηριότητα</h2>
            <button className="text-xs font-medium text-blue-600 hover:text-blue-700">Προβολή Όλων</button>
          </div>
          <div className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="text-sm text-gray-400 italic p-4 text-center">Δεν υπάρχει πρόσφατη δραστηριότητα.</p>
            ) : (
              recentActivity.map((act) => (
                <div key={act.id} className="flex items-start gap-4 p-4 rounded-xl bg-white border border-gray-50 hover:border-blue-100 hover:shadow-sm transition-all group">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 group-hover:bg-blue-50 transition-colors">
                    <CalendarIcon className="w-5 h-5 text-gray-400 group-hover:text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700">
                      <span className="font-bold text-gray-900">{act.client?.full_name}</span>: {act.notes || 'Νέα αλληλεπίδραση'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(act.interaction_date).toLocaleDateString('el-GR')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Sidebar - Quick Tasks */}
      <div className="w-full lg:w-80 space-y-6">
        <Card className="border-transparent shadow-sm rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Σημερινά Tasks</h2>
            <Link href="/tasks" className="text-xs font-medium text-blue-600 hover:text-blue-700">Όλα</Link>
          </div>
          <div className="space-y-4">
            {/* We could fetch real tasks here too */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center text-xs text-gray-400 italic">
              Δεν υπάρχουν επείγοντα tasks για σήμερα.
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function Bar({ label, value, max, color, hoverColor, textCol, status }: any) {
  const height = max > 0 ? (value / max) * 100 : 0
  return (
    <Link href={`/clients?status=${status}`} className="flex-1 flex flex-col items-center gap-2 group">
      <div className={`w-full ${color} rounded-t-lg transition-all ${hoverColor} cursor-pointer relative overflow-hidden`} style={{ height: `${Math.max(height, 5)}%` }}>
        <div className={`absolute inset-0 bg-gradient-to-t from-black/5 to-transparent`}></div>
      </div>
      <div className="text-[10px] text-gray-500 font-bold text-center uppercase tracking-wider truncate w-full">{label}</div>
      <div className={`text-sm font-extrabold ${textCol}`}>{value}</div>
    </Link>
  )
}
