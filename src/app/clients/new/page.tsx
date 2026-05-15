'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, User, Home, FileText, Phone, Mail, MapPin, AlignLeft } from 'lucide-react'
import type { ClientType } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { AIDocumentScanner } from '@/components/shared/AIDocumentScanner'

export default function NewClientPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    property_address: '',
    property_area: '',
    client_type: 'anakainizw_2026' as ClientType,
    assigned_to: 'Σέργιος',
    notes: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg('')
    
    const supabase = createClient()

    const { data, error } = await supabase.from('clients').insert({
      full_name: form.full_name,
      phone: form.phone || null,
      email: form.email || null,
      property_address: form.property_address || null,
      property_area: form.property_area ? Number(form.property_area) : null,
      client_type: form.client_type,
      status: 'interested', // Όλοι οι νέοι πελάτες/leads ξεκινάνε ως interested
      assigned_to: form.assigned_to,
      notes: form.notes || null
    }).select().single()

    if (error) {
      console.error(error)
      setErrorMsg('Υπήρξε σφάλμα κατά την αποθήκευση. Δοκιμάστε ξανά.')
      setIsSubmitting(false)
      return
    }

    // Δημιουργία φακέλου στο Dropbox (background)
    try {
      fetch('/api/clients/create-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          clientId: data.id, 
          clientName: data.full_name 
        }),
      });
    } catch (dbxError) {
      console.error('Dropbox creation failed:', dbxError);
      // Συνεχίζουμε κανονικά, δεν θέλουμε να σταματήσουμε το flow αν αποτύχει το Dropbox
    }

    router.push(`/clients/${data.id}`)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/clients" className="p-2 text-gray-500 hover:text-gray-900 hover:bg-white rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Νέος Πελάτης</h1>
            <p className="text-sm text-gray-500 mt-1">Καταχώρηση νέου πελάτη ή lead στο σύστημα</p>
          </div>
        </div>
      </div>

      {/* AI Assistant Tool */}
      <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100 shadow-sm p-6">
        <AIDocumentScanner 
          onScanComplete={(data) => {
            setForm(prev => ({
              ...prev,
              full_name: data.owner_name || prev.full_name,
              property_address: data.property_address || prev.property_address,
              property_area: data.property_area ? String(data.property_area) : prev.property_area,
            }))
          }} 
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Type Selection */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-500" />
            Τύπος Πελάτη
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <label className={`relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all ${
              form.client_type === 'anakainizw_2026' 
                ? 'border-purple-500 bg-purple-50/50' 
                : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
            }`}>
              <input 
                type="radio" 
                name="client_type" 
                value="anakainizw_2026" 
                className="sr-only"
                checked={form.client_type === 'anakainizw_2026'}
                onChange={(e) => setForm({...form, client_type: e.target.value as ClientType})}
              />
              <span className="font-bold text-purple-900 mb-1">Ανακαινίζω 2026</span>
              <span className="text-xs text-purple-700/70">Πρόγραμμα επιδότησης. Ενεργοποιεί το ειδικό pipeline εγγράφων.</span>
            </label>
            
            <label className={`relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all ${
              form.client_type === 'regular' 
                ? 'border-orange-500 bg-orange-50/50' 
                : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
            }`}>
              <input 
                type="radio" 
                name="client_type" 
                value="regular" 
                className="sr-only"
                checked={form.client_type === 'regular'}
                onChange={(e) => setForm({...form, client_type: e.target.value as ClientType})}
              />
              <span className="font-bold text-orange-900 mb-1">Κανονικός Πελάτης</span>
              <span className="text-xs text-orange-700/70">Ιδιωτικά έργα, ανακαινίσεις, νέες κατασκευές.</span>
            </label>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            Στοιχεία Επικοινωνίας
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Ονοματεπώνυμο *</label>
              <input 
                type="text" 
                required
                value={form.full_name}
                onChange={e => setForm({...form, full_name: e.target.value})}
                placeholder="π.χ. Γιώργος Παπαδόπουλος" 
                className="w-full text-sm border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Τηλέφωνο</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="tel" 
                    value={form.phone}
                    onChange={e => setForm({...form, phone: e.target.value})}
                    placeholder="69XXXXXXXX" 
                    className="w-full text-sm border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="email" 
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    placeholder="email@example.com" 
                    className="w-full text-sm border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Property Info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Home className="w-4 h-4 text-gray-400" />
            Στοιχεία Ακινήτου
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Διεύθυνση Ακινήτου</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  value={form.property_address}
                  onChange={e => setForm({...form, property_address: e.target.value})}
                  placeholder="Οδός, Αριθμός, Περιοχή" 
                  className="w-full text-sm border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Εμβαδόν (τ.μ.)</label>
              <div className="relative">
                <AlignLeft className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="number" 
                  value={form.property_area}
                  onChange={e => setForm({...form, property_area: e.target.value})}
                  placeholder="π.χ. 85" 
                  className="w-full text-sm border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notes & Assignment */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-gray-400" />
            Επιπλέον
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Σημειώσεις / Ιστορικό</label>
              <textarea 
                value={form.notes}
                onChange={e => setForm({...form, notes: e.target.value})}
                placeholder="Πώς μας βρήκε, τι χρειάζεται, ειδικές σημειώσεις..." 
                rows={3}
                className="w-full text-sm border border-gray-200 rounded-xl p-4 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white resize-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Ανάθεση σε</label>
              <select 
                value={form.assigned_to}
                onChange={e => setForm({...form, assigned_to: e.target.value})}
                className="w-full md:w-1/2 text-sm border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white appearance-none"
              >
                <option value="Σέργιος">Σέργιος</option>
                <option value="Συνέταιρος">Συνέταιρος</option>
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link 
            href="/clients"
            className="px-6 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
          >
            Ακύρωση
          </Link>
          <button 
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-800 transition-all shadow-sm active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Αποθήκευση Πελάτη
          </button>
        </div>
      </form>
    </div>
  )
}
