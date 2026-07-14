import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Calendar, Clock3, Heart, MapPin, PackageCheck, Users } from 'lucide-react'
import { changeJobStatus, getJob } from '../../services/jobService'
import { applyToJob, countApplicationsToday, hasApplied } from '../../services/applicationService'
import { isJobSaved, saveJob, unsaveJob } from '../../services/savedJobService'
import { notify } from '../../services/notificationService'
import type { Job } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { Button, Card, DemoNote, ErrorState, Field, JobStatusBadge, Modal, Textarea } from '../../components/ui'
import { JobDetailSkeleton } from '../../components/skeletons'
import { SERVICE_TIERS, PROPERTY_TYPES, DEMO_PLANS } from '../../constants'
import { formatDate, formatTime } from '../../utils/format'
import { cleanerPayout, formatMoney, platformFee } from '../../utils/fees'
import { applicationsRemainingToday } from '../../utils/validation'
import { canTransition } from '../../utils/statusTransitions'

export function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const { profile } = useAuth()
  const toast = useToast()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [applied, setApplied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [remaining, setRemaining] = useState<number | null>(null)
  const [showApply, setShowApply] = useState(false)
  const [message, setMessage] = useState('')
  const [experience, setExperience] = useState('')
  const [available, setAvailable] = useState(false)
  const [busy, setBusy] = useState(false)

  const isCleaner = profile?.role === 'cleaner'
  const isAssignedCleaner = isCleaner && job?.assignedCleanerId === profile?.uid

  const load = useCallback(async () => {
    if (!jobId) return
    setLoading(true)
    setError(false)
    try {
      const j = await getJob(jobId)
      setJob(j)
      if (j && profile?.role === 'cleaner') {
        const [a, s, used] = await Promise.all([
          hasApplied(profile.uid, j.id),
          isJobSaved(profile.uid, j.id),
          countApplicationsToday(profile.uid),
        ])
        setApplied(a)
        setSaved(s)
        setRemaining(applicationsRemainingToday(profile.demoPlan ?? 'basic', used))
      }
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [jobId, profile])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <JobDetailSkeleton />
  if (error) return <ErrorState message="Couldn't load this job." onRetry={load} />
  if (!job) return <ErrorState message="Job not found. It may have been removed." />

  async function submitApplication(e: FormEvent) {
    e.preventDefault()
    if (!profile || !job) return
    setBusy(true)
    try {
      await applyToJob(profile, job, message, experience, available)
      toast('success', 'Application sent! Chompy has his claws crossed. 🐊')
      setShowApply(false)
      setApplied(true)
      void load()
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not apply.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleSave() {
    if (!profile || !job) return
    try {
      if (saved) await unsaveJob(profile.uid, job.id)
      else await saveJob(profile.uid, job)
      setSaved(!saved)
    } catch {
      toast('error', 'Could not update saved jobs.')
    }
  }

  async function cleanerAction(to: 'in_progress' | 'awaiting_confirmation', label: string) {
    if (!profile || !job) return
    setBusy(true)
    try {
      await changeJobStatus(job, to, 'cleaner')
      await notify(job.employerId, {
        type: to === 'in_progress' ? 'job_started' : 'job_finished',
        title: label,
        body: `${profile.name} ${to === 'in_progress' ? 'started' : 'finished'} "${job.title}".`,
        link: `/employer/jobs/${job.id}`,
      })
      toast('success', label)
      void load()
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Action failed.')
    } finally {
      setBusy(false)
    }
  }

  const showAddress = isAssignedCleaner || profile?.role === 'admin' || profile?.uid === job.employerId
  const limitReached = remaining !== null && remaining <= 0

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black leading-tight text-navy-900">{job.title}</h1>
          <p className="mt-1 text-sm font-bold uppercase tracking-wide text-aqua-600">{SERVICE_TIERS[job.tier].label}</p>
        </div>
        <JobStatusBadge status={job.status} />
      </div>

      <Card>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="flex items-center gap-1 font-bold text-ink-600"><MapPin size={14} aria-hidden />Neighborhood</dt><dd className="font-extrabold text-navy-900">{job.neighborhood}</dd></div>
          <div><dt className="flex items-center gap-1 font-bold text-ink-600"><Calendar size={14} aria-hidden />When</dt><dd className="font-extrabold text-navy-900">{formatDate(job.date)}, {formatTime(job.startTime)}</dd></div>
          <div><dt className="flex items-center gap-1 font-bold text-ink-600"><Clock3 size={14} aria-hidden />Duration</dt><dd className="font-extrabold text-navy-900">{job.estimatedHours} hours</dd></div>
          <div><dt className="flex items-center gap-1 font-bold text-ink-600"><Users size={14} aria-hidden />Cleaners needed</dt><dd className="font-extrabold text-navy-900">{job.cleanersNeeded}</dd></div>
          <div><dt className="font-bold text-ink-600">Property</dt><dd className="font-extrabold text-navy-900">{PROPERTY_TYPES[job.propertyType]}</dd></div>
          <div><dt className="flex items-center gap-1 font-bold text-ink-600"><PackageCheck size={14} aria-hidden />Supplies</dt><dd className="font-extrabold text-navy-900">{job.suppliesProvided ? 'Provided' : 'Bring your own'}</dd></div>
        </dl>
        {showAddress ? (
          <p className="mt-3 rounded-lg bg-aqua-50 px-3 py-2 text-sm"><span className="font-bold text-ink-600">Address: </span><span className="font-extrabold text-navy-900">{job.address}</span></p>
        ) : (
          <p className="mt-3 rounded-lg bg-sand-100 px-3 py-2 text-xs font-semibold text-ink-600">Exact address is shared with the selected cleaner after hiring.</p>
        )}
      </Card>

      <Card>
        <h2 className="mb-2 font-extrabold text-navy-900">Description</h2>
        <p className="whitespace-pre-wrap text-sm text-ink-900">{job.description}</p>
        {job.specialInstructions && (
          <>
            <h3 className="mb-1 mt-4 font-extrabold text-navy-900">Special instructions</h3>
            <p className="whitespace-pre-wrap text-sm text-ink-900">{job.specialInstructions}</p>
          </>
        )}
      </Card>

      <Card>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-black text-navy-900">{formatMoney(job.hourlyRate)}<span className="text-sm font-bold text-ink-600">/hr</span></span>
          <span className="font-bold text-lime-600">Estimated total {formatMoney(job.estimatedTotal)}</span>
        </div>
        {isCleaner && (
          <p className="mt-2 text-sm text-ink-600">
            Simulated payout preview: you'd receive <strong>{formatMoney(cleanerPayout(job.estimatedTotal))}</strong> (90%); platform fee {formatMoney(platformFee(job.estimatedTotal))} (10%).
          </p>
        )}
        <DemoNote className="mt-3" />
      </Card>

      {/* Cleaner actions */}
      {isCleaner && job.status === 'open' && (
        <div className="flex gap-2">
          <Button className="flex-1" disabled={applied || limitReached} onClick={() => setShowApply(true)}>
            {applied ? 'Application sent ✓' : limitReached ? 'Daily limit reached' : 'Apply to this job'}
          </Button>
          <Button variant="ghost" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? 'Unsave job' : 'Save job'}>
            <Heart size={18} fill={saved ? 'currentColor' : 'none'} className={saved ? 'text-coral-500' : ''} aria-hidden />
            {saved ? 'Saved' : 'Save'}
          </Button>
        </div>
      )}
      {isCleaner && remaining !== null && job.status === 'open' && !applied && (
        <p className="text-center text-xs font-semibold text-ink-600">
          {remaining} of {DEMO_PLANS.basic.dailyApplications} Basic-plan applications left today.{' '}
          <Link to="/cleaner/settings" className="font-bold text-aqua-600 hover:underline">Upgrade (demo)</Link>
        </p>
      )}
      {isAssignedCleaner && canTransition(job.status, 'in_progress', 'cleaner') && (
        <Button className="w-full" loading={busy} onClick={() => cleanerAction('in_progress', 'Job started — have a great clean!')}>
          I've arrived — start job
        </Button>
      )}
      {isAssignedCleaner && canTransition(job.status, 'awaiting_confirmation', 'cleaner') && (
        <Button variant="coral" className="w-full" loading={busy} onClick={() => cleanerAction('awaiting_confirmation', 'Marked finished — waiting for employer confirmation.')}>
          Mark work finished
        </Button>
      )}

      <Modal open={showApply} onClose={() => setShowApply(false)} title={`Apply to "${job.title}"`}>
        <form onSubmit={submitApplication} className="space-y-4">
          <Field label="Message to the employer">
            <Textarea required minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Hi! I'd love to help with this job because…" />
          </Field>
          <Field label="Relevant experience">
            <Textarea required minLength={10} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="3 years cleaning condos in Brickell…" />
          </Field>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-ink-900">
            <input type="checkbox" required checked={available} onChange={(e) => setAvailable(e.target.checked)} className="h-5 w-5 accent-aqua-600" />
            I confirm I'm available on {formatDate(job.date)} at {formatTime(job.startTime)}.
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setShowApply(false)}>Cancel</Button>
            <Button type="submit" loading={busy}>Send application</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
