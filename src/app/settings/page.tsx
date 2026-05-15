'use client'

import { useState } from 'react'
import { User, Bell, Shield, Cloud, Palette, Save, ArrowLeft, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile')
  const router = useRouter()

  const tabs = [
    { id: 'profile', label: 'Προφίλ', icon: User },
    { id: 'notifications', label: 'Ειδοποιήσεις', icon: Bell },
    { id: 'security', label: 'Ασφάλεια', icon: Shield },
    { id: 'integrations', label: 'Συνδέσεις (Dropbox)', icon: Cloud },
    { id: 'appearance', label: 'Εμφάνιση', icon: Palette },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/" className="p-2 text-gray-500 hover:text-gray-900 hover:bg-white rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Ρυθμίσεις</h1>
          <p className="text-sm text-gray-500 mt-1">Διαχείριση του λογαριασμού και της εφαρμογής</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' 
                  : 'text-gray-500 hover:bg-white hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
          <div className="pt-4 mt-4 border-t border-gray-100">
            <button 
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
              onClick={() => {/* Logout logic */}}
            >
              <LogOut className="w-4 h-4" />
              Αποσύνδεση
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {activeTab === 'profile' && (
            <div className="p-8 space-y-8">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-3xl font-black shadow-xl">
                  Σ
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Σέργιος</h3>
                  <p className="text-sm text-gray-500">Administrator</p>
                  <button className="text-xs font-bold text-blue-600 hover:text-blue-700 mt-2">Αλλαγή Φωτογραφίας</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ονοματεπώνυμο</label>
                  <input 
                    type="text" 
                    defaultValue="Σέργιος"
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email</label>
                  <input 
                    type="email" 
                    defaultValue="sergios@diataxi.gr"
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all" 
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50 flex justify-end">
                <button className="flex items-center gap-2 bg-gray-900 text-white px-8 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200">
                  <Save className="w-4 h-4" />
                  Αποθήκευση
                </button>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="p-8 space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Εξωτερικές Συνδέσεις</h3>
              <div className="p-6 rounded-2xl border border-blue-100 bg-blue-50/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Cloud className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Dropbox</h4>
                    <p className="text-xs text-gray-500">Αυτόματη δημιουργία φακέλων πελατών</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase">Συνδεδεμένο</span>
                  <button className="text-xs font-bold text-gray-400 hover:text-red-500 transition-colors ml-4">Αποσύνδεση</button>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'profile' && activeTab !== 'integrations' && (
            <div className="p-12 text-center text-gray-400 italic">
              Αυτή η ενότητα θα είναι διαθέσιμη σύντομα.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
