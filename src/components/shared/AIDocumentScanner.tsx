'use client'

import { useState } from 'react'
import { Sparkles, Loader2, FileUp, Check, X } from 'lucide-react'

interface AIDocumentScannerProps {
  onScanComplete: (data: {
    owner_name?: string | null
    property_address?: string | null
    property_area?: number | null
    document_type?: string | null
  }) => void
}

export function AIDocumentScanner({ onScanComplete }: AIDocumentScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsScanning(true)
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/ai/analyze-document', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setResult(data)
      } else {
        console.error('Scan failed')
      }
    } catch (error) {
      console.error('Error scanning document:', error)
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <label className={`
          flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer shadow-sm
          ${isScanning ? 'bg-gray-100 text-gray-400 pointer-events-none' : 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95'}
        `}>
          {isScanning ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isScanning ? 'Ανάλυση εγγράφου...' : 'Σάρωση με AI (E9, Άδεια κλπ)'}
          <input 
            type="file" 
            className="hidden" 
            accept=".pdf,image/*" 
            onChange={handleFileChange}
            disabled={isScanning}
          />
        </label>
        <p className="text-[10px] text-gray-400 max-w-[120px] leading-tight">
          Ανεβάστε PDF για αυτόματη συμπλήρωση στοιχείων
        </p>
      </div>

      {result && (
        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-purple-900 uppercase">Βρέθηκαν στοιχεία:</h3>
            <button onClick={() => setResult(null)} className="text-purple-400 hover:text-purple-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <ul className="space-y-2 mb-4">
            {result.owner_name && (
              <li className="flex items-center gap-2 text-sm text-purple-800">
                <Check className="w-3.5 h-3.5 text-purple-500" />
                <span className="font-semibold">Όνομα:</span> {result.owner_name}
              </li>
            )}
            {result.property_address && (
              <li className="flex items-center gap-2 text-sm text-purple-800">
                <Check className="w-3.5 h-3.5 text-purple-500" />
                <span className="font-semibold">Διεύθυνση:</span> {result.property_address}
              </li>
            )}
            {result.property_area && (
              <li className="flex items-center gap-2 text-sm text-purple-800">
                <Check className="w-3.5 h-3.5 text-purple-500" />
                <span className="font-semibold">Εμβαδόν:</span> {result.property_area} τ.μ.
              </li>
            )}
          </ul>
          <button
            onClick={() => {
              onScanComplete(result)
              setResult(null)
            }}
            className="w-full bg-purple-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-purple-700 transition-colors"
          >
            Εφαρμογή Στοιχείων
          </button>
        </div>
      )}
    </div>
  )
}
