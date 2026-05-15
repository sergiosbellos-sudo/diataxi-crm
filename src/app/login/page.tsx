import { login, signup } from './actions'

export default function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
        
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center text-white font-bold shadow-md text-lg">
            D
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-gray-900">Diataxi.</span>
        </div>

        {searchParams.error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium mb-6 text-center border border-red-100">
            {searchParams.error}
          </div>
        )}

        <form className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Email</label>
            <input 
              id="email" 
              name="email" 
              type="email" 
              required 
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
              placeholder="Το email σου"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Κωδικός</label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              required 
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
              placeholder="••••••••"
            />
          </div>
          
          {/* Μόνο για την πρώτη φορά. Μετά μπορείς να το σβήσεις! */}
          <div className="pt-2 border-t border-gray-100 mt-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">
              Ονοματεπώνυμο (Μόνο για Εγγραφή)
            </label>
            <input 
              id="fullName" 
              name="fullName" 
              type="text" 
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all bg-gray-50/50 focus:bg-white"
              placeholder="π.χ. Σέργιος"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              formAction={signup} 
              className="flex-1 bg-white text-gray-700 border border-gray-200 px-4 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              Εγγραφή
            </button>
            <button 
              formAction={login} 
              className="flex-1 bg-gray-900 text-white px-4 py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
            >
              Είσοδος
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}
