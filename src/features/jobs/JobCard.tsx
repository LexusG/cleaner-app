import { Link } from 'react-router-dom'
import { Calendar, Clock3, MapPin, Users } from 'lucide-react'
import type { Job } from '../../types'
import { Card, JobStatusBadge } from '../../components/ui'
import { SERVICE_TIERS } from '../../constants'
import { formatDate, formatTime } from '../../utils/format'
import { formatMoney } from '../../utils/fees'

/** Public job card. Never shows the private street address. */
export function JobCard({ job, to }: { job: Job; to: string }) {
  return (
    <Link to={to} className="block rounded-2xl">
      <Card interactive className="h-full">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="font-extrabold leading-snug text-navy-900">{job.title}</h3>
          <JobStatusBadge status={job.status} />
        </div>
        <p className="mb-1 text-xs font-bold uppercase tracking-wide text-aqua-600">{SERVICE_TIERS[job.tier].label}</p>
        <div className="space-y-1 text-sm text-ink-600">
          <p className="flex items-center gap-1.5"><MapPin size={14} aria-hidden /> {job.neighborhood}</p>
          <p className="flex items-center gap-1.5"><Calendar size={14} aria-hidden /> {formatDate(job.date)} at {formatTime(job.startTime)}</p>
          <p className="flex items-center gap-1.5"><Clock3 size={14} aria-hidden /> {job.estimatedHours}h · <Users size={14} aria-hidden /> {job.applicantCount} applicant{job.applicantCount === 1 ? '' : 's'}</p>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-lg font-black text-navy-900">{formatMoney(job.hourlyRate)}<span className="text-xs font-bold text-ink-600">/hr</span></span>
          <span className="text-sm font-bold text-lime-600">≈ {formatMoney(job.estimatedTotal)} total</span>
        </div>
      </Card>
    </Link>
  )
}
