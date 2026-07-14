import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { changeJobStatus, getJob, listEmployerJobs } from '../../services/jobService'
import { acceptApplication, listJobApplications, setApplicationStatus } from '../../services/applicationService'
import { notify } from '../../services/notificationService'
import { recordCompletionTransactions } from '../../services/simulatedPaymentService'
import type { Application, Job } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { AppStatusBadge, Avatar, Button, Card, DemoNote, ErrorState, JobStatusBadge, Modal } from '../../components/ui'
import { JobListSkeleton, ListSkeleton } from '../../components/skeletons'
import { ChompyState } from '../../components/Chompy'
import { JobCard } from './JobCard'
import { canTransition } from '../../utils/statusTransitions'
import { formatMoney, platformFee, cleanerPayout, listingFee } from '../../utils/fees'
import { timeAgo } from '../../utils/format'

export function MyJobsPage() {
  const { profile } = useAuth()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    if (!profile) return
    setError(false)
    listEmployerJobs(profile.uid).then(setJobs).catch(() => setError(true))
  }, [profile])

  useEffect(load, [load])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-black text-navy-900">My jobs</h1>
        <Link to="/employer/post-job" className="rounded-xl bg-coral-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-coral-600">Post job</Link>
      </div>
      {error && <ErrorState message="Couldn't load your jobs." onRetry={load} />}
      {!error && jobs === null && <JobListSkeleton />}
      {jobs?.length === 0 && (
        <ChompyState
          mood="wave"
          title="No jobs yet"
          message="Post your first cleaning job and Chompy will round up Miami's best cleaners."
          action={<Link to="/employer/post-job" className="rounded-xl bg-aqua-600 px-5 py-2.5 font-bold text-white hover:bg-aqua-500">Post your first job</Link>}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {jobs?.map((j) => <JobCard key={j.id} job={j} to={`/employer/jobs/${j.id}`} />)}
      </div>
    </div>
  )
}

/** Employer view of one job: manage status + review applicants. */
export function EmployerJobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const { profile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [job, setJob] = useState<Job | null>(null)
  const [apps, setApps] = useState<Application[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmAccept, setConfirmAccept] = useState<Application | null>(null)

  const load = useCallback(async () => {
    if (!jobId) return
    setError(false)
    setLoading(true)
    try {
      const j = await getJob(jobId)
      setJob(j)
      if (j) setApps(await listJobApplications(j.id))
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [jobId])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <ListSkeleton />
  if (error) return <ErrorState message="Couldn't load this job." onRetry={load} />
  if (!job || job.employerId !== profile?.uid) return <ErrorState message="Job not found." />

  async function act(fn: () => Promise<void>, success: string) {
    setBusy(true)
    try {
      await fn()
      toast('success', success)
      await load()
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Action failed.')
    } finally {
      setBusy(false)
    }
  }

  const activeApps = apps?.filter((a) => !['withdrawn'].includes(a.status)) ?? []

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-black leading-tight text-navy-900">{job.title}</h1>
        <JobStatusBadge status={job.status} />
      </div>

      <Card>
        <p className="text-sm text-ink-600">{job.neighborhood} · {job.date} {job.startTime} · {job.estimatedHours}h · {formatMoney(job.hourlyRate)}/hr</p>
        <p className="mt-1 text-sm"><span className="font-bold text-ink-600">Address:</span> <span className="font-extrabold text-navy-900">{job.address}</span></p>
        {job.assignedCleanerName && <p className="mt-1 text-sm"><span className="font-bold text-ink-600">Assigned to:</span> <span className="font-extrabold text-navy-900">{job.assignedCleanerName}</span></p>}
      </Card>

      <Card>
        <h2 className="mb-2 font-extrabold text-navy-900">Simulated payments</h2>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-ink-600">Listing fee</dt><dd className="font-bold">{formatMoney(listingFee())} · {job.status === 'draft' ? 'not charged (draft)' : 'simulated'}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-600">Estimated job total</dt><dd className="font-bold">{formatMoney(job.estimatedTotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-600">Platform fee (10%)</dt><dd className="font-bold">{formatMoney(platformFee(job.estimatedTotal))}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-600">Cleaner payout (90%)</dt><dd className="font-bold">{formatMoney(cleanerPayout(job.estimatedTotal))}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-600">Payment status</dt><dd className="font-bold">{job.status === 'completed' ? 'Simulated as settled' : 'Simulated as pending'}</dd></div>
        </dl>
        <DemoNote className="mt-3" />
      </Card>

      <div className="flex flex-wrap gap-2">
        {canTransition(job.status, 'open', 'employer') && (
          <Button loading={busy} onClick={() => act(() => changeJobStatus(job, 'open', 'employer'), 'Job published!')}>Publish job</Button>
        )}
        {['draft', 'open'].includes(job.status) && (
          <Button variant="ghost" onClick={() => navigate(`/employer/jobs/${job.id}/edit`)}><Pencil size={16} aria-hidden /> Edit</Button>
        )}
        {canTransition(job.status, 'completed', 'employer') && (
          <Button
            variant="coral"
            loading={busy}
            onClick={() =>
              act(async () => {
                await changeJobStatus(job, 'completed', 'employer')
                await recordCompletionTransactions(job)
                if (job.assignedCleanerId) {
                  await notify(job.assignedCleanerId, {
                    type: 'job_completed',
                    title: 'Job completed 🎉',
                    body: `"${job.title}" was confirmed complete. Simulated payout: ${formatMoney(cleanerPayout(job.estimatedTotal))}.`,
                    link: `/cleaner/jobs/${job.id}`,
                  })
                }
              }, 'Completion confirmed. Great job all around!')
            }
          >
            Confirm completion
          </Button>
        )}
        {canTransition(job.status, 'cancelled', 'employer') && (
          <Button
            variant="danger"
            loading={busy}
            onClick={() => {
              if (!window.confirm('Cancel this job? This cannot be undone.')) return
              void act(async () => {
                await changeJobStatus(job, 'cancelled', 'employer')
                if (job.assignedCleanerId) {
                  await notify(job.assignedCleanerId, {
                    type: 'job_cancelled',
                    title: 'Job cancelled',
                    body: `"${job.title}" was cancelled by the employer.`,
                    link: `/cleaner/applications`,
                  })
                }
              }, 'Job cancelled.')
            }}
          >
            Cancel job
          </Button>
        )}
      </div>

      <section aria-labelledby="applicants">
        <h2 id="applicants" className="mb-2 text-lg font-extrabold text-navy-900">
          Applicants ({activeApps.length})
        </h2>
        {job.status !== 'open' && activeApps.length === 0 && <p className="text-sm text-ink-600">Applications are closed for this job.</p>}
        {job.status === 'open' && activeApps.length === 0 && (
          <ChompyState mood="sleepy" title="No applicants yet" message="Hang tight — cleaners browse new jobs all day. Chompy will nudge you when someone applies." />
        )}
        <div className="space-y-3">
          {activeApps.map((a) => (
            <Card key={a.id}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Avatar name={a.cleanerName} size={40} />
                  <div>
                    <p className="font-extrabold text-navy-900">{a.cleanerName}</p>
                    <p className="text-xs text-ink-600">Applied {timeAgo(a.createdAt)} · {a.availabilityConfirmed ? 'Availability confirmed' : 'Availability not confirmed'}</p>
                  </div>
                </div>
                <AppStatusBadge status={a.status} />
              </div>
              <p className="mt-3 text-sm text-ink-900"><span className="font-bold">Message:</span> {a.message}</p>
              <p className="mt-1 text-sm text-ink-900"><span className="font-bold">Experience:</span> {a.experienceSummary}</p>
              {job.status === 'open' && ['submitted', 'under_review', 'shortlisted'].includes(a.status) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button onClick={() => setConfirmAccept(a)}>Select this cleaner</Button>
                  {a.status !== 'shortlisted' && (
                    <Button variant="ghost" loading={busy} onClick={() => act(() => setApplicationStatus(a, 'shortlisted'), 'Shortlisted.')}>Shortlist</Button>
                  )}
                  {a.status === 'submitted' && (
                    <Button variant="ghost" loading={busy} onClick={() => act(() => setApplicationStatus(a, 'under_review'), 'Marked under review.')}>Mark under review</Button>
                  )}
                  <Button variant="danger" loading={busy} onClick={() => act(() => setApplicationStatus(a, 'rejected'), 'Application declined.')}>Decline</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      <Modal open={!!confirmAccept} onClose={() => setConfirmAccept(null)} title="Select this cleaner?">
        {confirmAccept && (
          <div className="space-y-4">
            <p className="text-sm text-ink-900">
              <strong>{confirmAccept.cleanerName}</strong> will be assigned to "{job.title}". All other active applications will be declined and no new applications will be accepted.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirmAccept(null)}>Cancel</Button>
              <Button
                loading={busy}
                onClick={() =>
                  act(async () => {
                    await acceptApplication(job, confirmAccept)
                    setConfirmAccept(null)
                  }, `${confirmAccept.cleanerName} is hired! 🎉`)
                }
              >
                Yes, hire them
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
