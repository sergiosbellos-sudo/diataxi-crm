export type ClientType = 'anakainizw_2026' | 'regular'

export type ClientStatus =
  | 'interested'    // Ενδιαφέρον
  | 'contacted'     // Επικοινωνήσαμε
  | 'proposal_sent' // Προσφορά Στάλθηκε
  | 'signed'        // Υπογράφηκε
  | 'in_progress'   // Σε Εξέλιξη
  | 'completed'     // Ολοκληρώθηκε
  | 'lost'          // Χαμένος
  | 'archived'      // Αρχείο

export type InteractionType = 'call' | 'meeting' | 'email' | 'other'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'
export type DocumentStatus = 'has' | 'missing' | 'we_handle' | 'not_applicable'
export type PipelineStepStatus = 'pending' | 'in_progress' | 'completed' | 'blocked' | 'not_applicable'

export interface Profile {
  id: string
  full_name: string
  display_name: string
  created_at: string
}

export interface Client {
  id: string
  full_name: string
  phone: string | null
  email: string | null
  property_address: string | null
  property_area: number | null
  client_type: ClientType
  status: ClientStatus
  assigned_to: string | null
  notes: string | null
  created_at: string
  updated_at: string
  profiles?: Profile
}

export interface PipelineStep {
  id: string
  name: string
  description: string | null
  order_index: number
  client_type: 'anakainizw_2026' | 'regular' | 'both'
  service_type: string
  is_active: boolean
  created_at: string
  step_documents?: StepDocument[]
}

export interface StepDocument {
  id: string
  step_id: string
  document_name: string
  description: string | null
  is_required: boolean
  order_index: number
  created_at: string
}

export interface ClientPipelineStep {
  id: string
  client_id: string
  step_id: string
  status: PipelineStepStatus
  notes: string | null
  completed_at: string | null
  created_at: string
  pipeline_steps?: PipelineStep
}

export interface ClientDocument {
  id: string
  client_id: string
  document_id: string
  status: DocumentStatus
  notes: string | null
  created_at: string
  updated_at: string
  step_documents?: StepDocument
}

export interface Interaction {
  id: string
  client_id: string
  interaction_type: InteractionType
  interaction_date: string
  notes: string | null
  promises: string | null
  partner_id: string | null
  follow_up_date: string | null
  created_at: string
  profiles?: Profile
}

export interface Task {
  id: string
  client_id: string | null
  project_id: string | null
  title: string
  description: string | null
  due_date: string | null
  priority: TaskPriority
  status: TaskStatus
  created_by: string | null
  created_at: string
  updated_at: string
  clients?: Pick<Client, 'id' | 'full_name'>
}

export interface Project {
  id: string
  client_id: string | null
  name: string
  description: string | null
  project_type: string | null
  status: 'planning' | 'active' | 'paused' | 'completed' | 'cancelled'
  quote_amount: number | null
  start_date: string | null
  estimated_end_date: string | null
  actual_end_date: string | null
  assigned_to: string | null
  notes: string | null
  created_at: string
  updated_at: string
  clients?: Pick<Client, 'id' | 'full_name'>
}

export interface ProjectTransaction {
  id: string
  project_id: string
  transaction_type: 'income' | 'expense'
  amount: number
  description: string
  category: string | null
  transaction_date: string
  created_at: string
}

// --- Helpers ---

export function getStatusMacro(status: ClientStatus): 'interested' | 'agreed' | 'completed' | 'negative' {
  if (['interested', 'contacted', 'proposal_sent'].includes(status)) return 'interested'
  if (['signed', 'in_progress'].includes(status)) return 'agreed'
  if (status === 'completed') return 'completed'
  return 'negative'
}

export const STATUS_LABELS: Record<ClientStatus, string> = {
  interested: 'Ενδιαφέρον',
  contacted: 'Επικοινωνήσαμε',
  proposal_sent: 'Προσφορά Στάλθηκε',
  signed: 'Υπογράφηκε',
  in_progress: 'Σε Εξέλιξη',
  completed: 'Ολοκληρώθηκε',
  lost: 'Χαμένος',
  archived: 'Αρχείο',
}

export const STATUS_DOT: Record<ClientStatus, string> = {
  interested: 'bg-yellow-400',
  contacted: 'bg-blue-400',
  proposal_sent: 'bg-orange-400',
  signed: 'bg-indigo-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  lost: 'bg-red-400',
  archived: 'bg-gray-400',
}

export const STATUS_BADGE: Record<ClientStatus, string> = {
  interested: 'bg-yellow-50 text-yellow-700',
  contacted: 'bg-blue-50 text-blue-700',
  proposal_sent: 'bg-orange-50 text-orange-700',
  signed: 'bg-indigo-50 text-indigo-700',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-green-50 text-green-700',
  lost: 'bg-red-50 text-red-700',
  archived: 'bg-gray-50 text-gray-600',
}

export const INTERACTION_LABELS: Record<InteractionType, string> = {
  call: 'Τηλεφώνημα',
  meeting: 'Συνάντηση',
  email: 'Email',
  other: 'Άλλο',
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Χαμηλή',
  medium: 'Μέτρια',
  high: 'Υψηλή',
}

export const PRIORITY_BADGE: Record<TaskPriority, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-yellow-50 text-yellow-700',
  high: 'bg-red-50 text-red-600',
}

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  has: 'Έχει',
  missing: 'Λείπει',
  we_handle: 'Το αναλαμβάνουμε',
  not_applicable: 'Δεν εφαρμόζεται',
}
