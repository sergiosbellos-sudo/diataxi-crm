import { MapPin, Home, User, FileText } from 'lucide-react'

// Use a plain props interface to avoid circular deps
interface ClientInfo {
  full_name: string
  phone: string | null
  email: string | null
  property_address: string | null
  property_area: number | null
  assigned_to: string | null
  notes: string | null
  created_at: string
  dropbox_folder_url?: string | null
}

export function InfoTab({ client }: { client: ClientInfo }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Contact details */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4" /> Στοιχεία Επικοινωνίας
        </h2>
        <div className="space-y-3">
          <Row label="Ονοματεπώνυμο" value={client.full_name} />
          <Row label="Τηλέφωνο" value={client.phone} />
          <Row label="Email" value={client.email} />
          <Row label="Ανατεθειμένος σε" value={client.assigned_to} />
        </div>
      </div>

      {/* Property details */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
          <Home className="w-4 h-4" /> Στοιχεία Ακινήτου
        </h2>
        <div className="space-y-3">
          <Row label="Διεύθυνση" value={client.property_address} />
          <Row label="Τετραγωνικά" value={client.property_area ? `${client.property_area} τ.μ.` : null} />
        </div>
      </div>

      {/* Notes */}
      {client.notes && (
        <div className="lg:col-span-2 bg-amber-50 rounded-2xl border border-amber-100 p-6">
          <h2 className="text-sm font-bold text-amber-700 uppercase tracking-wider flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4" /> Σημειώσεις
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed">{client.notes}</p>
        </div>
      )}

      {/* Dropbox Link */}
      {client.dropbox_folder_url && (
        <div className="lg:col-span-2">
          <a 
            href={client.dropbox_folder_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-bold border border-blue-100 hover:bg-blue-100 transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M6 2l6 3.75L18 2l4 2.5v4.5l-4 2.5 4 2.5v4.5L18 21l-6-3.75L6 21l-4-2.5v-4.5l4-2.5-4-2.5V4.5L6 2zm0 4.375l-2.667 1.667L6 9.708l2.667-1.666L6 6.375zM18 6.375l-2.667 1.667L18 9.708l2.667-1.666L18 6.375zM12 10.125l-2.667 1.667L12 13.458l2.667-1.666L12 10.125zM6 13.875l-2.667 1.667L6 17.208l2.667-1.666L6 13.875zM18 13.875l-2.667 1.667L18 17.208l2.667-1.666L18 13.875z"/></svg>
            Άνοιγμα Φακέλου στο Dropbox
          </a>
        </div>
      )}

      {/* Meta */}
      <div className="lg:col-span-2">
        <p className="text-xs text-gray-400">
          Δημιουργήθηκε: {new Date(client.created_at).toLocaleDateString('el-GR')}
        </p>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-xs text-gray-400 w-28 sm:w-32 pt-0.5 shrink-0">{label}</span>
      <span className="text-sm text-gray-900 font-medium flex-1 min-w-0 break-words">{value || <span className="text-gray-300 font-normal">—</span>}</span>
    </div>
  )
}
