import { Link, NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const links = [
  { to: '/jobs', label: 'Find Jobs' },
  { to: '/cleaners', label: 'Find Cleaners' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/pricing', label: 'Pricing' },
]

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { profile } = useAuth()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-ink-600/10 bg-sand-50/95 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-black text-navy-900">
            <img src="/chompy.svg" alt="" width={32} height={32} />
            Swept<span className="text-aqua-600">The</span>Job
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'bg-aqua-100 text-aqua-600' : 'text-ink-600 hover:text-navy-900'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {profile ? (
              <Link to={`/${profile.role}`} className="ml-2 rounded-xl bg-aqua-600 px-4 py-2 text-sm font-bold text-white hover:bg-aqua-500">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="ml-2 rounded-xl px-4 py-2 text-sm font-bold text-navy-900 hover:bg-sand-100">
                  Sign In
                </Link>
                <Link to="/register" className="rounded-xl bg-coral-500 px-4 py-2 text-sm font-bold text-white hover:bg-coral-600">
                  Get Started
                </Link>
              </>
            )}
          </div>
          <button
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 md:hidden"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
        {open && (
          <div className="slide-up border-t border-ink-600/10 bg-sand-50 px-4 pb-4 md:hidden">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 font-bold text-navy-900 hover:bg-sand-100">
                {l.label}
              </NavLink>
            ))}
            {profile ? (
              <Link to={`/${profile.role}`} onClick={() => setOpen(false)} className="mt-2 block rounded-xl bg-aqua-600 px-4 py-3 text-center font-bold text-white">
                Dashboard
              </Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="rounded-xl border border-ink-600/25 px-4 py-3 text-center font-bold text-navy-900">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="rounded-xl bg-coral-500 px-4 py-3 text-center font-bold text-white">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-ink-600/10 bg-navy-950 px-4 py-8 text-center text-sm text-sand-100">
        <p className="font-bold">Swept The Job — Miami's cleaning marketplace 🌴</p>
        <p className="mt-1 opacity-70">MVP demo. No real payments are processed.</p>
      </footer>
    </div>
  )
}
