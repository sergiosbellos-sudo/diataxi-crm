'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, FolderOpen, Settings, ChevronDown, CheckSquare, LogOut } from 'lucide-react'
import { logout } from '@/app/login/actions'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tasks', label: 'Εργασίες', icon: CheckSquare, badge: '4' },
  { href: '/clients', label: 'Πελάτες', icon: Users },
  { href: '/projects', label: 'Έργα', icon: FolderOpen },
]

export function Sidebar() {
  const pathname = usePathname()

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-30">
      {/* Logo */}
      <div className="p-4 border-b border-gray-50">
        <div className="flex items-center justify-between px-2 py-2 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white font-bold shadow-md">
              D
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900 leading-tight">Diataxi.</span>
              <span className="text-[10px] text-gray-500 font-medium tracking-wide uppercase">Workspace</span>
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Nav */}
      <div className="px-4 py-4 flex-1">
        <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">Main Menu</div>
        <nav className="space-y-1">
          {navItems.map(({ href, label, icon: Icon, badge }) => {
            const active = isActive(href)
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors group ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'} transition-colors`} />
                  {label}
                </div>
                {badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                    active ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom */}
      <div className="p-4 border-t border-gray-50 space-y-1">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
            pathname.startsWith('/settings')
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <Settings className="w-4 h-4 text-gray-400" />
          Ρυθμίσεις
        </Link>
        
        <form action={logout}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            Αποσύνδεση
          </button>
        </form>
      </div>
    </aside>
  )
}
