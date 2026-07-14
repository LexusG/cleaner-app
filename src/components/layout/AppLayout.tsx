import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  Bell, Briefcase, Calendar, ClipboardList, DollarSign, Heart, Home, LogOut,
  PlusCircle, Search, Settings, Shield, User, Users, type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logout } from '../../services/authService'
import { markAllRead, markRead, watchNotifications } from '../../services/notificationService'
import type { AppNotification, UserRole } from '../../types'
import { Avatar } from '../ui'
import { timeAgo } from '../../utils/format'

interface NavItem { to: string; label: string; icon: LucideIcon; bottom?: boolean }

const NAV: Record<UserRole, NavItem[]> = {
  cleaner: [
    { to: '/cleaner', label: 'Overview', icon: Home, bottom: true },
    { to: '/cleaner/find-jobs', label: 'Find Jobs', icon: Search, bottom: true },
    { to: '/cleaner/applications', label: 'Applications', icon: ClipboardList, bottom: true },
    { to: '/cleaner/saved', label: 'Saved Jobs', icon: Heart },
    { to: '/cleaner/schedule', label: 'Schedule', icon: Calendar },
    { to: '/cleaner/earnings', label: 'Earnings Preview', icon: DollarSign },
    { to: '/cleaner/profile', label: 'Profile', icon: User, bottom: true },
    { to: '/cleaner/settings', label: 'Settings', icon: Settings },
  ],
  employer: [
    { to: '/employer', label: 'Overview', icon: Home, bottom: true },
    { to: '/employer/post-job', label: 'Post Job', icon: PlusCircle, bottom: true },
    { to: '/employer/jobs', label: 'My Jobs', icon: Briefcase, bottom: true },
    { to: '/employer/applications', label: 'Applications', icon: ClipboardList },
    { to: '/employer/payments', label: 'Payments Preview', icon: DollarSign },
    { to: '/employer/profile', label: 'Profile', icon: User, bottom: true },
    { to: '/employer/settings', label: 'Settings', icon: Settings },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: Shield, bottom: true },
    { to: '/admin/users', label: 'Users', icon: Users, bottom: true },
    { to: '/admin/jobs', label: 'Jobs', icon: Briefcase, bottom: true },
    { to: '/admin/applications', label: 'Applications', icon: ClipboardList, bottom: true },
    { to: '/admin/transactions', label: 'Simulated Transactions', icon: DollarSign },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
}

function NotificationsBell({ userId }: { userId: string }) {
  const [items, setItems] = useState<AppNotification[]>([])
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const panelRef = useRef<HTMLDivElement>(null)
  const unread = items.filter((n) => !n.read).length

  useEffect(() => watchNotifications(userId, setItems), [userId])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onClick = (e: MouseEvent) => {
      if (!panelRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  }, [open])

  return (
    <div className="relative" ref={panelRef}>
      <button
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative rounded-xl p-2 text-navy-900 hover:bg-sand-100"
      >
        <Bell size={22} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral-500 px-1 text-xs font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="pop-in absolute right-0 z-50 mt-2 w-[min(92vw,22rem)] rounded-2xl border border-ink-600/10 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-ink-600/10 p-3">
            <h2 className="font-extrabold text-navy-900">Notifications</h2>
            {unread > 0 && (
              <button onClick={() => markAllRead(userId)} className="text-xs font-bold text-aqua-600 hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {items.length === 0 && <li className="p-4 text-sm text-ink-600">No notifications yet.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => {
                    if (!n.read) markRead(n.id)
                    setOpen(false)
                    navigate(n.link)
                  }}
                  className={`w-full border-b border-ink-600/5 p-3 text-left hover:bg-sand-50 ${n.read ? 'opacity-70' : ''}`}
                >
                  <p className="text-sm font-bold text-navy-900">
                    {!n.read && <span aria-label="unread" className="mr-1 inline-block h-2 w-2 rounded-full bg-coral-500" />}
                    {n.title}
                  </p>
                  <p className="text-xs text-ink-600">{n.body}</p>
                  <p className="mt-1 text-xs text-ink-600/70">{timeAgo(n.createdAt)}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function AppLayout() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  if (!profile) return null
  const items = NAV[profile.role]
  const bottomItems = items.filter((i) => i.bottom).slice(0, 5)

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-ink-600/10 bg-navy-950 p-4 text-sand-50 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 font-black">
          <img src="/chompy.svg" alt="" width={30} height={30} />
          Swept<span className="text-aqua-400">The</span>Job
        </Link>
        <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1">
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === `/${profile.role}`}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${
                  isActive ? 'bg-aqua-600 text-white' : 'text-sand-100/80 hover:bg-navy-900 hover:text-white'
                }`
              }
            >
              <i.icon size={18} aria-hidden />
              {i.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={async () => { await logout(); navigate('/') }}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-sand-100/80 hover:bg-navy-900 hover:text-white"
        >
          <LogOut size={18} aria-hidden /> Sign out
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-ink-600/10 bg-sand-50/95 px-4 py-2.5 backdrop-blur">
          <Link to="/" className="flex items-center gap-2 font-black text-navy-900 lg:hidden">
            <img src="/chompy.svg" alt="" width={26} height={26} />
            <span className="sr-only sm:not-sr-only">SweptTheJob</span>
          </Link>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <NotificationsBell userId={profile.uid} />
            <Link to={`/${profile.role}/profile`} aria-label="Your profile" className="lg:pointer-events-none">
              <Avatar name={profile.name} photoURL={profile.photoURL} size={36} />
            </Link>
            <button
              onClick={async () => { await logout(); navigate('/') }}
              aria-label="Sign out"
              className="rounded-xl p-2 text-navy-900 hover:bg-sand-100 lg:hidden"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-24 lg:pb-8">
          <Outlet />
        </main>

        {/* Mobile bottom nav */}
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-40 flex border-t border-ink-600/10 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {bottomItems.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === `/${profile.role}`}
              className={({ isActive }) =>
                `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
                  isActive ? 'text-aqua-600' : 'text-ink-600'
                }`
              }
            >
              <i.icon size={20} aria-hidden />
              {i.label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
