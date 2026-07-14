import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listOpenJobs } from '../../services/jobService'
import { listCleanerJobs } from '../../services/jobService'
import { countApplicationsToday, listCleanerApplications } from '../../services/applicationService'
import { listSavedJobs } from '../../services/savedJobService'
import type { Application, Job, SavedJob } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { AppStatusBadge, Card, DemoNote } from '../../components/ui'
import { JobListSkeleton, MetricGridSkeleton } from '../../components/skeletons'
import { JobCard } from '../jobs/JobCard'
import { DEMO_PLANS } from '../../constants'
import { applicationsRemainingToday } from '../../utils/validation'
import { cleanerPayout, formatMoney } from '../../utils/fees'
import { timeAgo } from '../../utils/format'

function profileCompletion(p: NonNullable<ReturnType<typeof useAuth>['profile']>): number {
  const checks = [p.bio, p.phone, (p.services ?? []).length > 0, (p.serviceAreas ?? []).length > 0, (p.availability ?? []).length > 0, (p.languages ?? []).length > 0, p.transportation, p.preferredRate]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

export function CleanerDashboard() {
  const { profile } = useAuth()
  const [recommended, setRecommended] = useState<Job[] | null>(null)
  const [myJobs, setMyJobs] = useState<Job[] | null>(null)
  const [apps, setApps] = useState<Application[] | null>(null)
  const [saved, setSaved] = useState<SavedJob[] | null>(null)
  const [usedToday, setUsedToday] = useState(0)

  useEffect(() => {
    if (!profile) return
    // One-shot fetches only — no listeners, small limits (free-tier friendly).
    listOpenJobs({ sort: 'newest' }).then((r) => setRecommended(r.jobs.slice(0, 4))).catch(() => setRecommended([]))
    listCleanerJobs(profile.uid, 20).then(setMyJobs).catch(() => setMyJobs([]))
    listCleanerApplications(profile.uid, 5).then(setApps).catch(() => setApps([]))
    listSavedJobs(profile.uid, 5).then(setSaved).catch(() => setSaved([]))
    countApplicationsToday(profile.uid).then(setUsedToday).catch(() => undefined)
  }, [profile])

  if (!profile) return null
  const plan = profile.demoPlan ?? 'basic'
  const remaining = applicationsRemainingToday(plan, usedToday)
  const completion = profileCompletion(profile)
  const upcoming = myJobs?.filter((j) => ['assigned', 'in_progress', 'awaiting_confirmation'].includes(j.status)) ?? []
  const completed = myJobs?.filter((j) => j.status === 'completed') ?? []
  const earnings = completed.reduce((s, j) => s + cleanerPayout(j.estimatedTotal), 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900">Hey {profile.name.split(' ')[0]}! 👋</h1>
        <p className="text-ink-600">Here's what's happening in your corner of Miami.</p>
      </div>

      {myJobs === null ? (
        <MetricGridSkeleton />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card>
            <p className="text-sm font-bold text-ink-600">Profile complete</p>
            <p className="text-2xl font-black text-navy-900">{completion}%</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-sand-100" role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
              <div className="h-full rounded-full bg-lime-500 transition-all" style={{ width: `${completion}%` }} />
            </div>
            {completion < 100 && <Link to="/cleaner/profile" className="mt-1 inline-block text-xs font-bold text-aqua-600 hover:underline">Finish profile</Link>}
          </Card>
          <Card>
            <p className="text-sm font-bold text-ink-600">Plan (demo)</p>
            <p className="text-2xl font-black text-navy-900">{DEMO_PLANS[plan].label}</p>
            <p className="text-xs text-ink-600">{remaining === null ? 'Unlimited applications' : `${remaining} application${remaining === 1 ? '' : 's'} left today`}</p>
          </Card>
          <Card>
            <p className="text-sm font-bold text-ink-600">Upcoming jobs</p>
            <p className="text-2xl font-black text-aqua-600">{upcoming.length}</p>
            <Link to="/cleaner/schedule" className="text-xs font-bold text-aqua-600 hover:underline">View schedule</Link>
          </Card>
          <Card>
            <p className="text-sm font-bold text-ink-600">Simulated earnings</p>
            <p className="text-2xl font-black text-lime-600">{formatMoney(earnings)}</p>
            <p className="text-xs text-ink-600">{completed.length} completed</p>
          </Card>
        </div>
      )}
      <DemoNote />

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-navy-900">Recommended jobs</h2>
          <Link to="/cleaner/find-jobs" className="text-sm font-bold text-aqua-600 hover:underline">See all</Link>
        </div>
        {recommended === null ? <JobListSkeleton count={2} /> : recommended.length === 0 ? (
          <p className="text-sm text-ink-600">No open jobs right now — check back soon.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recommended.map((j) => <JobCard key={j.id} job={j} to={`/cleaner/jobs/${j.id}`} />)}
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-900">Recent applications</h2>
            <Link to="/cleaner/applications" className="text-sm font-bold text-aqua-600 hover:underline">All</Link>
          </div>
          {apps?.length === 0 && <p className="text-sm text-ink-600">No applications yet.</p>}
          <div className="space-y-2">
            {apps?.map((a) => (
              <Card key={a.id}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <Link to={`/cleaner/jobs/${a.jobId}`} className="text-sm font-extrabold text-navy-900 hover:underline">{a.jobTitle}</Link>
                    <p className="text-xs text-ink-600">{timeAgo(a.createdAt)}</p>
                  </div>
                  <AppStatusBadge status={a.status} />
                </div>
              </Card>
            ))}
          </div>
        </section>
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-900">Saved jobs</h2>
            <Link to="/cleaner/saved" className="text-sm font-bold text-aqua-600 hover:underline">All</Link>
          </div>
          {saved?.length === 0 && <p className="text-sm text-ink-600">Tap the heart on a job to save it.</p>}
          <div className="space-y-2">
            {saved?.map((s) => (
              <Card key={s.id}>
                <Link to={`/cleaner/jobs/${s.jobId}`} className="text-sm font-extrabold text-navy-900 hover:underline">{s.jobTitle}</Link>
                <p className="text-xs text-ink-600">{s.neighborhood} · {formatMoney(s.hourlyRate)}/hr</p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
