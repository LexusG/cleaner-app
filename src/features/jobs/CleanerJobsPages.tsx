import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listCleanerJobs } from '../../services/jobService'
import type { Job } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { Card, DemoNote, ErrorState, JobStatusBadge } from '../../components/ui'
import { ListSkeleton, MetricGridSkeleton } from '../../components/skeletons'
import { ChompyState } from '../../components/Chompy'
import { formatDate, formatTime } from '../../utils/format'
import { cleanerPayout, formatMoney } from '../../utils/fees'

function useAssignedJobs() {
  const { profile } = useAuth()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [error, setError] = useState(false)
  const load = useCallback(() => {
    if (!profile) return
    setError(false)
    listCleanerJobs(profile.uid).then(setJobs).catch(() => setError(true))
  }, [profile])
  useEffect(load, [load])
  return { jobs, error, load }
}

export function SchedulePage() {
  const { jobs, error, load } = useAssignedJobs()
  const upcoming = jobs?.filter((j) => ['assigned', 'in_progress', 'awaiting_confirmation'].includes(j.status)) ?? []

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black text-navy-900">Schedule</h1>
      {error && <ErrorState message="Couldn't load your schedule." onRetry={load} />}
      {!error && jobs === null && <ListSkeleton />}
      {jobs !== null && upcoming.length === 0 && (
        <ChompyState mood="sleepy" title="Nothing scheduled" message="When an employer hires you, the job lands here with the full address and timing." />
      )}
      <div className="space-y-3">
        {upcoming
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((j) => (
            <Card key={j.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <Link to={`/cleaner/jobs/${j.id}`} className="font-extrabold text-navy-900 hover:underline">{j.title}</Link>
                  <p className="text-sm text-ink-600">{formatDate(j.date)} at {formatTime(j.startTime)} · {j.neighborhood} · {j.estimatedHours}h</p>
                  <p className="text-sm font-semibold text-navy-900">{j.address}</p>
                </div>
                <JobStatusBadge status={j.status} />
              </div>
            </Card>
          ))}
      </div>
    </div>
  )
}

export function EarningsPage() {
  const { jobs, error, load } = useAssignedJobs()
  const completed = jobs?.filter((j) => j.status === 'completed') ?? []
  const pending = jobs?.filter((j) => ['assigned', 'in_progress', 'awaiting_confirmation'].includes(j.status)) ?? []
  const earned = completed.reduce((s, j) => s + cleanerPayout(j.estimatedTotal), 0)
  const upcoming = pending.reduce((s, j) => s + cleanerPayout(j.estimatedTotal), 0)

  return (
    <div>
      <h1 className="mb-1 text-2xl font-black text-navy-900">Earnings preview</h1>
      <DemoNote className="mb-4" />
      {error && <ErrorState message="Couldn't load earnings." onRetry={load} />}
      {!error && jobs === null && <MetricGridSkeleton count={2} />}
      {jobs !== null && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <p className="text-sm font-bold text-ink-600">Simulated earnings</p>
              <p className="text-2xl font-black text-lime-600">{formatMoney(earned)}</p>
              <p className="text-xs text-ink-600">{completed.length} completed job{completed.length === 1 ? '' : 's'}</p>
            </Card>
            <Card>
              <p className="text-sm font-bold text-ink-600">Upcoming (simulated)</p>
              <p className="text-2xl font-black text-aqua-600">{formatMoney(upcoming)}</p>
              <p className="text-xs text-ink-600">{pending.length} active job{pending.length === 1 ? '' : 's'}</p>
            </Card>
          </div>
          <h2 className="mb-2 mt-6 text-lg font-extrabold text-navy-900">Completed jobs</h2>
          {completed.length === 0 && <p className="text-sm text-ink-600">Completed jobs and their simulated payouts will appear here.</p>}
          <div className="space-y-2">
            {completed.map((j) => (
              <Card key={j.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-navy-900">{j.title}</p>
                    <p className="text-xs text-ink-600">{formatDate(j.date)} · {j.neighborhood}</p>
                  </div>
                  <p className="font-black text-lime-600">{formatMoney(cleanerPayout(j.estimatedTotal))}</p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
