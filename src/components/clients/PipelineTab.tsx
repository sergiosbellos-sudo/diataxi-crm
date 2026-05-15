'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Wrench, MinusCircle, ChevronDown, ChevronUp, Loader2, FolderOpen } from 'lucide-react'
import type { DocumentStatus, PipelineStepStatus, ClientPipelineStep, ClientDocument } from '@/types/database'
import { createClient } from '@/lib/supabase/client'

const STEP_STATUS_STYLES: Record<PipelineStepStatus, string> = {
  completed: 'bg-green-50 text-green-700 border-green-200',
  in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
  pending: 'bg-gray-50 text-gray-500 border-gray-200',
  blocked: 'bg-red-50 text-red-700 border-red-200',
  not_applicable: 'bg-gray-50 text-gray-400 border-gray-100',
}

const STEP_STATUS_LABELS: Record<PipelineStepStatus, string> = {
  completed: 'Ολοκληρώθηκε',
  in_progress: 'Σε εξέλιξη',
  pending: 'Εκκρεμεί',
  blocked: 'Αποκλεισμένο',
  not_applicable: 'Δεν εφαρμόζεται',
}

const DOC_ICON: Record<DocumentStatus, JSX.Element> = {
  has: <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />,
  missing: <XCircle className="w-4 h-4 text-red-400 shrink-0" />,
  we_handle: <Wrench className="w-4 h-4 text-blue-500 shrink-0" />,
  not_applicable: <MinusCircle className="w-4 h-4 text-gray-300 shrink-0" />,
}

const DOC_LABEL: Record<DocumentStatus, string> = {
  has: 'Έχει',
  missing: 'Λείπει',
  we_handle: 'Το αναλαμβάνουμε',
  not_applicable: 'Δεν εφαρμόζεται',
}

// Default Template Data from seed_documents.sql
const DEFAULT_STEPS = [
  { 
    name: 'Νομιμοποίηση Αυθαιρέτου', 
    order_index: 1,
    service_type: 'nomimopoihsh',
    documents: [
      'Συμβόλαιο Ιδιοκτησίας',
      'Ε9 (Πρόσφατο)',
      'Υπεύθυνη Δήλωση Ιδιοκτήτη',
      'Εξουσιοδότηση Μηχανικού',
      'Στέλεχος Οικοδομικής Άδειας',
      'Τοπογραφικό Διάγραμμα',
      'Κατόψεις / Τομές',
      'Αποδεικτικά Παλαιότητας'
    ]
  },
  { 
    name: 'Έκδοση ΠΕΑ', 
    order_index: 2,
    service_type: 'pea',
    documents: [
      'Συμβόλαιο Ακινήτου',
      'ΚΑΕΚ (Κτηματολόγιο)',
      'Κάτοψη Ιδιοκτησίας',
      'Φύλλο Συντήρησης Λέβητα',
      'Στοιχεία Ιδιοκτήτη (ΑΦΜ/ΔΟΥ)',
      'Τιμολόγια Παρεμβάσεων'
    ]
  },
  { 
    name: 'Ηλεκτρονική Ταυτότητα Κτιρίου', 
    order_index: 3,
    service_type: 'htk',
    documents: [
      'Στέλεχος Οικοδομικής Άδειας',
      'Εγκεκριμένα Σχέδια Πολεοδομίας',
      'Τίτλοι Ιδιοκτησίας & Ε9',
      'Πιστοποιητικό Ενεργειακής Απόδοσης (ΠΕΑ)',
      'Βεβαίωση Τακτοποίησης Αυθαιρέτου',
      'Πίνακας Χιλιοστών',
      'Πιστοποιητικό Κτηματολογίου'
    ]
  },
  { 
    name: 'Πρόγραμμα Εξοικονομώ', 
    order_index: 4,
    service_type: 'exoikonomo',
    documents: [
      'Εκκαθαριστικό Σημείωμα',
      'Αστυνομική Ταυτότητα',
      'Ηλεκτρονική Ταυτότητα Κτιρίου (ΗΤΚ)',
      '1ο ΠΕΑ (Πριν τις παρεμβάσεις)',
      'Συναίνεση Συνιδιοκτητών',
      'Οικοδομική Άδεια / Νομιμότητα'
    ]
  }
]

export function PipelineTab({ clientId }: { clientId: string }) {
  const [steps, setSteps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string[]>([])
  const [isInitializing, setIsInitializing] = useState(false)

  const fetchData = async () => {
    const supabase = createClient()
    
    // Fetch steps for this client
    const { data: clientSteps } = await supabase
      .from('client_pipeline_steps')
      .select('*, pipeline_steps(*)')
      .eq('client_id', clientId)
      .order('pipeline_steps(order_index)')

    if (clientSteps && clientSteps.length > 0) {
      // Fetch documents for this client
      const { data: clientDocs } = await supabase
        .from('client_documents')
        .select('*, step_documents(*)')
        .eq('client_id', clientId)

      // Group docs by step
      const groupedSteps = clientSteps.map(cs => ({
        ...cs,
        name: cs.pipeline_steps?.name,
        documents: clientDocs?.filter(cd => cd.step_documents?.step_id === cs.step_id)
          .map(cd => ({
            ...cd,
            name: cd.step_documents?.document_name
          })) || []
      }))

      setSteps(groupedSteps)
      setExpanded(prev => prev.length === 0 ? [groupedSteps[0]?.id] : prev)
    } else {
      setSteps([])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [clientId])

  const initializePipeline = async () => {
    setIsInitializing(true)
    const supabase = createClient()

    // 1. Check if templates exist, if not create them (this is a bit hacky but works for a single-user setup)
    const { data: existingSteps } = await supabase.from('pipeline_steps').select('id').limit(1)
    
    let stepIds: string[] = []
    
    if (!existingSteps || existingSteps.length === 0) {
      // Create templates
      for (const s of DEFAULT_STEPS) {
        const { data: newStep } = await supabase.from('pipeline_steps').insert({
          name: s.name,
          order_index: s.order_index,
          client_type: 'anakainizw_2026',
          service_type: 'renovation'
        }).select().single()
        
        if (newStep) {
          stepIds.push(newStep.id)
          // Create doc templates
          for (const docName of s.documents) {
            await supabase.from('step_documents').insert({
              step_id: newStep.id,
              document_name: docName
            })
          }
        }
      }
    } else {
      // Just get existing steps for this client type
      const { data: templates } = await supabase.from('pipeline_steps').select('id').eq('client_type', 'anakainizw_2026')
      if (templates) stepIds = templates.map(t => t.id)
    }

    // 2. Initialize for this client
    for (const stepId of stepIds) {
      const { data: clientStep } = await supabase.from('client_pipeline_steps').insert({
        client_id: clientId,
        step_id: stepId,
        status: 'pending'
      }).select().single()

      if (clientStep) {
        const { data: docTemplates } = await supabase.from('step_documents').select('id').eq('step_id', stepId)
        if (docTemplates) {
          for (const dt of docTemplates) {
            await supabase.from('client_documents').insert({
              client_id: clientId,
              document_id: dt.id,
              status: 'missing'
            })
          }
        }
      }
    }

    await fetchData()
    setIsInitializing(false)
  }

  const toggleExpand = (id: string) => {
    setExpanded(e => e.includes(id) ? e.filter(x => x !== id) : [...e, id])
  }

  const cycleDocStatus = async (docId: string, currentStatus: DocumentStatus) => {
    const cycle: DocumentStatus[] = ['missing', 'has', 'we_handle', 'not_applicable']
    const nextStatus = cycle[(cycle.indexOf(currentStatus) + 1) % cycle.length]
    
    const supabase = createClient()
    const { error } = await supabase
      .from('client_documents')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', docId)
    
    if (!error) {
      setSteps(prev => prev.map(s => ({
        ...s,
        documents: s.documents.map((d: any) => d.id === docId ? { ...d, status: nextStatus } : d)
      })))
    }
  }

  const updateStepStatus = async (stepId: string, newStatus: PipelineStepStatus) => {
    const supabase = createClient()
    const { error } = await supabase
      .from('client_pipeline_steps')
      .update({ status: newStatus, completed_at: newStatus === 'completed' ? new Date().toISOString() : null })
      .eq('id', stepId)
    
    if (!error) {
      setSteps(prev => prev.map(s => s.id === stepId ? { ...s, status: newStatus } : s))
    }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-12 text-gray-400 gap-3">
      <Loader2 className="w-6 h-6 animate-spin" />
      <span className="text-sm">Φόρτωση Pipeline...</span>
    </div>
  )

  if (steps.length === 0) return (
    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center space-y-4">
      <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
        <FolderOpen className="w-8 h-8 text-blue-500" />
      </div>
      <div>
        <h3 className="font-bold text-gray-900">Δεν έχει ξεκινήσει το Pipeline</h3>
        <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
          Ξεκινήστε την παρακολούθηση των βημάτων και των εγγράφων για αυτόν τον πελάτη.
        </p>
      </div>
      <button 
        onClick={initializePipeline}
        disabled={isInitializing}
        className="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 disabled:opacity-50"
      >
        {isInitializing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Προετοιμασία...
          </>
        ) : (
          'Έναρξη Pipeline "Ανακαινίζω 2026"'
        )}
      </button>
    </div>
  )

  return (
    <div className="space-y-4">
      {steps.map((step, idx) => {
        const docs = step.documents || []
        const done = docs.filter((d: any) => d.status === 'has' || d.status === 'we_handle').length
        const total = docs.length
        const isOpen = expanded.includes(step.id)

        return (
          <div key={step.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Step header */}
            <div className="flex flex-col sm:flex-row sm:items-center p-5 hover:bg-gray-50/50 transition-colors">
              <button
                onClick={() => toggleExpand(step.id)}
                className="flex-1 flex items-center gap-3 text-left"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  step.status === 'completed' ? 'bg-green-100 text-green-700' :
                  step.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-500'
                }`}>
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-gray-900 text-sm truncate">{step.name}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-wider">{done}/{total} έγγραφα</div>
                </div>
              </button>
              
              <div className="flex items-center gap-3 mt-4 sm:mt-0 pl-11 sm:pl-0">
                <select 
                  value={step.status}
                  onChange={(e) => updateStepStatus(step.id, e.target.value as PipelineStepStatus)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border outline-none transition-all ${STEP_STATUS_STYLES[step.status as PipelineStepStatus]}`}
                >
                  {Object.entries(STEP_STATUS_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
                <button onClick={() => toggleExpand(step.id)} className="p-1">
                  {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
            </div>

            {/* Documents */}
            {isOpen && (
              <div className="border-t border-gray-50 bg-gray-50/30 divide-y divide-gray-50">
                {docs.length === 0 ? (
                  <div className="px-5 py-4 text-xs text-gray-400 italic">Δεν υπάρχουν εγγραφές για αυτό το βήμα.</div>
                ) : (
                  docs.map((doc: any) => (
                    <button
                      key={doc.id}
                      onClick={() => cycleDocStatus(doc.id, doc.status)}
                      className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors text-left group"
                    >
                      <div className="shrink-0 transition-transform group-active:scale-90">
                        {DOC_ICON[doc.status as DocumentStatus]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-medium ${doc.status === 'not_applicable' ? 'text-gray-300 line-through' : 'text-gray-700'}`}>
                          {doc.name}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Κατάσταση: {DOC_LABEL[doc.status as DocumentStatus]}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
