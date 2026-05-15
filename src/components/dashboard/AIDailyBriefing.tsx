'use client'

import { useEffect, useState } from 'react'
import { Sparkles, Loader2, Calendar, AlertCircle } from 'lucide-react'

export function AIDailyBriefing() {
  const [briefing, setBriefing] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBriefing = async () => {
      try {
        const response = await fetch('/api/ai/daily-briefing')
        if (response.ok) {
          const data = await response.json()
          setBriefing(data.briefing)
        }
      } catch (error) {
        console.error('Error fetching briefing:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchBriefing()
  }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-6 flex items-center justify-center min-h-[120px]">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
          <span className="text-xs text-gray-400 font-medium">Το AI ετοιμάζει το briefing...</span>
        </div>
      </div>
    )
  }

  if (!briefing) return null

  return (
    <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100 shadow-sm p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Sparkles className="w-12 h-12 text-purple-600" />
      </div>
      
      <div className="relative z-10 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-purple-600 rounded-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-sm font-bold text-gray-900 tracking-tight">AI Daily Briefing</h2>
          <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-bold uppercase">Σήμερα</span>
        </div>
        
        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap italic">
          "{briefing}"
        </div>
      </div>
    </div>
  )
}
