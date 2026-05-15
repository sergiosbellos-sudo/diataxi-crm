import { User } from "lucide-react"
import { GlobalSearch } from "./GlobalSearch"
import { NotificationsDropdown } from "./NotificationsDropdown"
import Link from "next/link"

export function Navbar() {
  return (
    <header className="h-16 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex-1 flex items-center gap-4">
        <GlobalSearch />
      </div>
      <div className="flex items-center gap-4">
        <NotificationsDropdown />
        <div className="h-8 w-px bg-gray-200/50"></div>
        <Link href="/settings" className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer bg-white/50 backdrop-blur-sm pr-4 pl-1 py-1 rounded-full border border-white/60 shadow-sm hover:bg-white transition-all group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-inner group-hover:scale-105 transition-transform">
            <User className="w-4 h-4" />
          </div>
          <span>Σέργιος</span>
        </Link>
      </div>
    </header>
  )
}
