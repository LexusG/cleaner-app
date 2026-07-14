import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import { listEmployerJobs } from '../../services/jobService'
import { listEmployerApplications } from '../../services/applicationService'
import type { Application, Job } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { AppStatusBadge, Card, DemoNote, JobStatusBadge } from '../../components/ui'
import { MetricGridSkeleton } from '../../components/skeletons'
import { formatMoney, listingFee } from '../../utils/fees'
import { timeAgo } from '../../utils/format'

export function EmployerDashboard() {
  const { profile } = useAuth()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [apps, setApps] = useState<Application[] | null>(null)

  useEffect(() => {
    if (!profile) return
    listEmployerJobs(profile.uid).then(setJobs).catch(() => setJobs([]))
    listEmployerApplications(profile.uid, 6).then(setApps).catch(() => setApps([]))
  }, [profile])

  if (!profile) return null
  const by = (statuses: Job['status'][]) => jobs?.filter((j) => statuses.includes(j.status)) ?? []
  const published = jobs?.filter((j) => j.status !== 'draft') ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-navy-900">Welcome, {profile.businessName || profile.name.split(' ')[0]}!</h1>
          <p className="text-ink-600">Manage your cleaning jobs across Miami.</p>
        </div>
        <Link to="/employer/post-job" className="inline-flex items-center gap-2 rounded-xl bg-coral-500 px-4 py-2.5 font-bold text-white hover:bg-coral-600">
          <PlusCircle size={18} aria-hidden /> Post a job
        </Link>
      </div>

      {jobs === null ? (
        <MetricGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              ['Active jobs', by(['open']).length, 'text-lime-600'],
              ['Drafts', by(['draft']).length, 'text-ink-600'],
              ['Assigned', by(['assigned', 'in_progress']).length, 'text-aqua-600'],
              ['Awaiting confirm', by(['awaiting_confirmation']).length, 'text-coral-600'],
              ['Completed', by(['completed']).length, 'text-navy-900'],
              ['Listing fees (demo)', formatMoney(published.length * listingFee()), 'text-navy-900'],
            ] as const
          ).map(([label, value, color]) => (
            <Card key={label}>
              <p className="text-xs font-bold text-ink-600">{label}</p>
              <p className={`text-xl font-black ${color}`}>{value}</p>
            </Card>
          ))}
        </div>
      )}
      <DemoNote />

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-navy-900">Your jobs</h2>
          <Link to="/employer/jobs" className="text-sm font-bold text-aqua-600 hover:underline">All jobs</Link>
        </div>
        {jobs?.length === 0 && <p className="text-sm text-ink-600">No jobs yet. Post your first job to get started!</p>}
        <div className="space-y-2">
          {jobs?.slice(0, 5).map((j) => (
            <Card key={j.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <Link to={`/employer/jobs/${j.id}`} className="font-extrabold text-navy-900 hover:underline">{j.title}</Link>
                  <p className="text-xs text-ink-600">{j.neighborhood} · {j.date} · {j.applicantCount} applicant{j.applicantCount === 1 ? '' : 's'}</p>
                </div>
                <JobStatusBadge status={j.status} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-navy-900">Recent activity</h2>
          <Link to="/employer/applications" className="text-sm font-bold text-aqua-600 hover:underline">All applications</Link>
        </div>
        {apps?.length === 0 && <p className="text-sm text-ink-600">Applications to your jobs will show up here.</p>}
        <div className="space-y-2">
          {apps?.map((a) => (
            <Card key={a.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-navy-900">{a.cleanerName} → <Link to={`/employer/jobs/${a.jobId}`} className="text-aqua-600 hover:underline">{a.jobTitle}</Link></p>
                  <p className="text-xs text-ink-600">{timeAgo(a.createdAt)}</p>
                </div>
                <AppStatusBadge status={a.status} />
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
