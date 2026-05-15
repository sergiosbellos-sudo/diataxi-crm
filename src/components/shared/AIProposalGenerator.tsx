'use client'

import { useState } from 'react'
import { Sparkles, Loader2, Copy, FileText, Mail } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface AIProposalGeneratorProps {
  clientId: string
}

export function AIProposalGenerator({ clientId }: AIProposalGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [draft, setDraft] = useState('')
  const [type, setType] = useState<'email' | 'proposal'>('email')

  const generateDraft = async (selectedType: 'email' | 'proposal') => {
    setIsLoading(true)
    setType(selectedType)
    setIsOpen(true)
    setDraft('')

    try {
      const response = await fetch('/api/ai/generate-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, type: selectedType }),
      })

      if (response.ok) {
        const data = await response.json()
        setDraft(data.draft)
      } else {
        setDraft('Σφάλμα κατά τη δημιουργία προσχεδίου.')
      }
    } catch (error) {
      console.error('Error generating proposal:', error)
      setDraft('Σφάλμα σύνδεσης.')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(draft)
    // Could add a toast notification here
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={() => generateDraft('email')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 transition-all shadow-sm"
        >
          <Mail className="w-3.5 h-3.5" />
          AI Email Draft
        </button>
        <button
          onClick={() => generateDraft('proposal')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI Proposal
        </button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              {type === 'email' ? 'AI Email Draft' : 'AI Project Proposal'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 min-h-[200px]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 py-12 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                <p className="text-sm animate-pulse">Το AI δημιουργεί το προσχέδιο...</p>
              </div>
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
                {draft}
              </pre>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Κλείσιμο
            </button>
            <button
              onClick={copyToClipboard}
              disabled={isLoading || !draft}
              className="flex items-center gap-2 px-6 py-2 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all disabled:opacity-50"
            >
              <Copy className="w-4 h-4" />
              Αντιγραφή
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
