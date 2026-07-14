import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listCleanerApplications, listEmployerApplications, withdrawApplication } from '../../services/applicationService'
import { listSavedJobs, unsaveJob } from '../../services/savedJobService'
import type { Application, SavedJob } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { AppStatusBadge, Button, Card, ErrorState } from '../../components/ui'
import { ListSkeleton } from '../../components/skeletons'
import { ChompyState } from '../../components/Chompy'
import { timeAgo, formatDate } from '../../utils/format'
import { formatMoney } from '../../utils/fees'

export function CleanerApplicationsPage() {
  const { profile } = useAuth()
  const toast = useToast()
  const [apps, setApps] = useState<Application[] | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    if (!profile) return
    setError(false)
    listCleanerApplications(profile.uid).then(setApps).catch(() => setError(true))
  }, [profile])

  useEffect(load, [load])

  async function withdraw(a: Application) {
    if (!window.confirm(`Withdraw your application to "${a.jobTitle}"?`)) return
    try {
      await withdrawApplication(a)
      toast('info', 'Application withdrawn.')
      load()
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not withdraw.')
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">My applications</h1>
      {error && <ErrorState message="Couldn't load applications." onRetry={load} />}
      {!error && apps === null && <ListSkeleton />}
      {apps?.length === 0 && (
        <ChompyState
          mood="wave"
          title="No applications yet"
          message="Browse open jobs and send your first application — it only takes a minute."
          action={<Link to="/cleaner/find-jobs" className="rounded-xl bg-aqua-600 px-5 py-2.5 font-bold text-white hover:bg-aqua-500">Find jobs</Link>}
        />
      )}
      <div className="space-y-3">
        {apps?.map((a) => (
          <Card key={a.id}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <Link to={`/cleaner/jobs/${a.jobId}`} className="font-extrabold text-navy-900 hover:underline">{a.jobTitle}</Link>
                <p className="text-xs text-ink-600">Applied {timeAgo(a.createdAt)}</p>
              </div>
              <AppStatusBadge status={a.status} />
            </div>
            {['submitted', 'under_review', 'shortlisted'].includes(a.status) && (
              <div className="mt-3">
                <Button variant="danger" onClick={() => withdraw(a)}>Withdraw</Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}

export function SavedJobsPage() {
  const { profile } = useAuth()
  const [saved, setSaved] = useState<SavedJob[] | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    if (!profile) return
    setError(false)
    listSavedJobs(profile.uid).then(setSaved).catch(() => setError(true))
  }, [profile])

  useEffect(load, [load])

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">Saved jobs</h1>
      {error && <ErrorState message="Couldn't load saved jobs." onRetry={load} />}
      {!error && saved === null && <ListSkeleton />}
      {saved?.length === 0 && (
        <ChompyState mood="sleepy" title="Nothing saved yet" message="Tap the heart on any job to keep it here for later." />
      )}
      <div className="space-y-3">
        {saved?.map((s) => (
          <Card key={s.id}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <Link to={`/cleaner/jobs/${s.jobId}`} className="font-extrabold text-navy-900 hover:underline">{s.jobTitle}</Link>
                <p className="text-xs text-ink-600">{s.neighborhood} · {formatDate(s.date)} · {formatMoney(s.hourlyRate)}/hr</p>
              </div>
              <Button variant="ghost" onClick={() => profile && unsaveJob(profile.uid, s.jobId).then(load)}>Remove</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function EmployerApplicationsPage() {
  const { profile } = useAuth()
  const [apps, setApps] = useState<Application[] | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    if (!profile) return
    setError(false)
    listEmployerApplications(profile.uid).then(setApps).catch(() => setError(true))
  }, [profile])

  useEffect(load, [load])

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">Applications received</h1>
      {error && <ErrorState message="Couldn't load applications." onRetry={load} />}
      {!error && apps === null && <ListSkeleton />}
      {apps?.length === 0 && (
        <ChompyState mood="sleepy" title="No applications yet" message="Once cleaners apply to your jobs, you'll review them here." />
      )}
      <div className="space-y-3">
        {apps?.map((a) => (
          <Card key={a.id}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-extrabold text-navy-900">{a.cleanerName}</p>
                <Link to={`/employer/jobs/${a.jobId}`} className="text-sm text-aqua-600 hover:underline">{a.jobTitle}</Link>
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
