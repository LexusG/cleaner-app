import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  adminCancelJob, getAdminStats, listAllApplications, listAllJobs, listAllTransactions,
  listUsers, searchUsersByEmail, setUserStatus,
} from '../../services/adminService'
import type { Application, Job, SimulatedTransaction, UserProfile } from '../../types'
import { useToast } from '../../context/ToastContext'
import { AppStatusBadge, Avatar, Button, Card, DemoNote, ErrorState, Input, JobStatusBadge } from '../../components/ui'
import { ListSkeleton, MetricGridSkeleton, TableSkeleton } from '../../components/skeletons'
import { formatMoney } from '../../utils/fees'
import { timeAgo } from '../../utils/format'

type Stats = Awaited<ReturnType<typeof getAdminStats>>

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<UserProfile[] | null>(null)
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    setError(false)
    getAdminStats().then(setStats).catch(() => setError(true))
    listUsers(6).then(setUsers).catch(() => setUsers([]))
    listAllJobs(6).then(setJobs).catch(() => setJobs([]))
  }, [])

  useEffect(load, [load])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-navy-900">Admin overview</h1>
      {error && <ErrorState message="Couldn't load platform stats. Are you signed in as an admin?" onRetry={load} />}
      {!error && stats === null && <MetricGridSkeleton count={8} />}
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ['Total users', stats.totalUsers], ['Cleaners', stats.cleaners], ['Employers', stats.employers],
              ['Applications', stats.applications], ['Open jobs', stats.openJobs], ['Assigned jobs', stats.assignedJobs],
              ['Completed jobs', stats.completedJobs], ['Cancelled jobs', stats.cancelledJobs],
            ] as const
          ).map(([label, value]) => (
            <Card key={label}><p className="text-xs font-bold text-ink-600">{label}</p><p className="text-2xl font-black text-navy-900">{value}</p></Card>
          ))}
          <Card className="col-span-2"><p className="text-xs font-bold text-ink-600">Simulated listing fees</p><p className="text-2xl font-black text-coral-600">{formatMoney(stats.listingFees)}</p></Card>
          <Card className="col-span-2"><p className="text-xs font-bold text-ink-600">Simulated platform fees</p><p className="text-2xl font-black text-lime-600">{formatMoney(stats.platformFees)}</p></Card>
        </div>
      )}
      <DemoNote />
      <div className="grid gap-4 md:grid-cols-2">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-900">Recent users</h2>
            <Link to="/admin/users" className="text-sm font-bold text-aqua-600 hover:underline">All</Link>
          </div>
          {users === null ? <ListSkeleton count={3} /> : (
            <div className="space-y-2">
              {users.map((u) => (
                <Card key={u.uid}>
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} photoURL={u.photoURL} size={36} />
                    <div><p className="text-sm font-extrabold text-navy-900">{u.name}</p><p className="text-xs capitalize text-ink-600">{u.role} · {u.status}</p></div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-900">Recent jobs</h2>
            <Link to="/admin/jobs" className="text-sm font-bold text-aqua-600 hover:underline">All</Link>
          </div>
          {jobs === null ? <ListSkeleton count={3} /> : (
            <div className="space-y-2">
              {jobs.map((j) => (
                <Card key={j.id}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-navy-900">{j.title}</p>
                    <JobStatusBadge status={j.status} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export function AdminUsersPage() {
  const toast = useToast()
  const [users, setUsers] = useState<UserProfile[] | null>(null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    setError(false)
    listUsers().then(setUsers).catch(() => setError(true))
  }, [])
  useEffect(load, [load])

  async function search(e: FormEvent) {
    e.preventDefault()
    if (!query.trim()) return load()
    try {
      setUsers(await searchUsersByEmail(query))
    } catch {
      setError(true)
    }
  }

  async function toggle(u: UserProfile) {
    const next = u.status === 'active' ? 'disabled' : 'active'
    if (!window.confirm(`${next === 'disabled' ? 'Disable' : 'Restore'} ${u.name}'s account?`)) return
    try {
      await setUserStatus(u.uid, next)
      toast('success', `Account ${next === 'disabled' ? 'disabled' : 'restored'}.`)
      setUsers((us) => us?.map((x) => (x.uid === u.uid ? { ...x, status: next } : x)) ?? null)
    } catch {
      toast('error', 'Could not update the account.')
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">Users</h1>
      <form onSubmit={search} className="mb-4 flex gap-2">
        <Input type="search" placeholder="Search by exact email…" aria-label="Search users by email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button type="submit" variant="ghost">Search</Button>
      </form>
      {error && <ErrorState message="Couldn't load users." onRetry={load} />}
      {!error && users === null && <TableSkeleton />}
      <div className="space-y-2">
        {users?.map((u) => (
          <Card key={u.uid}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={u.name} photoURL={u.photoURL} size={40} />
                <div>
                  <p className="font-extrabold text-navy-900">{u.name}</p>
                  <p className="text-xs text-ink-600">{u.email} · <span className="capitalize">{u.role}</span> · joined {timeAgo(u.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${u.status === 'active' ? 'bg-lime-100 text-lime-600' : 'bg-coral-100 text-coral-600'}`}>{u.status}</span>
                {u.role !== 'admin' && (
                  <Button variant={u.status === 'active' ? 'danger' : 'primary'} onClick={() => toggle(u)}>
                    {u.status === 'active' ? 'Disable' : 'Restore'}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs text-ink-600">Disabling is application-level only (Firestore flag). Firebase Auth users cannot be deleted from a browser client.</p>
    </div>
  )
}

export function AdminJobsPage() {
  const toast = useToast()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [error, setError] = useState(false)
  const load = useCallback(() => {
    setError(false)
    listAllJobs().then(setJobs).catch(() => setError(true))
  }, [])
  useEffect(load, [load])

  async function cancel(j: Job) {
    if (!window.confirm(`Cancel "${j.title}"? Use for inappropriate or fraudulent listings.`)) return
    try {
      await adminCancelJob(j.id)
      toast('success', 'Job cancelled.')
      load()
    } catch {
      toast('error', 'Could not cancel job.')
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">Jobs</h1>
      {error && <ErrorState message="Couldn't load jobs." onRetry={load} />}
      {!error && jobs === null && <TableSkeleton />}
      <div className="space-y-2">
        {jobs?.map((j) => (
          <Card key={j.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-extrabold text-navy-900">{j.title}</p>
                <p className="text-xs text-ink-600">{j.employerName} · {j.neighborhood} · {j.date} · {formatMoney(j.hourlyRate)}/hr · {j.applicantCount} applicants</p>
              </div>
              <div className="flex items-center gap-2">
                <JobStatusBadge status={j.status} />
                {!['completed', 'cancelled'].includes(j.status) && (
                  <Button variant="danger" onClick={() => cancel(j)}>Cancel</Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function AdminApplicationsPage() {
  const [apps, setApps] = useState<Application[] | null>(null)
  const [error, setError] = useState(false)
  const load = useCallback(() => {
    setError(false)
    listAllApplications().then(setApps).catch(() => setError(true))
  }, [])
  useEffect(load, [load])

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">Applications</h1>
      {error && <ErrorState message="Couldn't load applications." onRetry={load} />}
      {!error && apps === null && <TableSkeleton />}
      <div className="space-y-2">
        {apps?.map((a) => (
          <Card key={a.id}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-navy-900">{a.cleanerName} → {a.jobTitle}</p>
                <p className="text-xs text-ink-600">{timeAgo(a.createdAt)}</p>
              </div>
              <AppStatusBadge status={a.status} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function AdminTransactionsPage() {
  const [txns, setTxns] = useState<SimulatedTransaction[] | null>(null)
  const [error, setError] = useState(false)
  const load = useCallback(() => {
    setError(false)
    listAllTransactions().then(setTxns).catch(() => setError(true))
  }, [])
  useEffect(load, [load])

  const labels = { listing_fee: 'Listing fee', platform_fee: 'Platform fee', cleaner_payout: 'Cleaner payout' }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-black text-navy-900">Simulated transactions</h1>
      <DemoNote className="mb-4" />
      {error && <ErrorState message="Couldn't load transactions." onRetry={load} />}
      {!error && txns === null && <TableSkeleton />}
      <div className="space-y-2">
        {txns?.map((t) => (
          <Card key={t.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-extrabold text-navy-900">{labels[t.type]}</p>
                <p className="text-xs text-ink-600">Job {t.jobId.slice(0, 8)}… · {timeAgo(t.createdAt)} · simulated</p>
              </div>
              <p className="font-black text-navy-900">{formatMoney(t.amount)}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-black text-navy-900">Admin settings</h1>
      <Card>
        <h2 className="font-extrabold text-navy-900">Creating admins</h2>
        <p className="mt-1 text-sm text-ink-600">
          Admin roles are assigned manually: in the Firebase console, open the user's document in the <code>users</code> collection and set <code>role</code> to <code>"admin"</code>. Public registration can only create cleaner or employer accounts, and security rules block users from changing their own role.
        </p>
      </Card>
      <Card>
        <h2 className="font-extrabold text-navy-900">Platform settings</h2>
        <p className="mt-1 text-sm text-ink-600">
          Listing fee ($15) and platform fee (10%) are fixed constants in this MVP. The <code>platformSettings</code> collection is reserved for making these configurable in a future phase.
        </p>
      </Card>
    </div>
  )
}
