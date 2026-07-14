/** Reusable skeleton loaders sized to match their real counterparts (no layout shift). */

function Bone({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />
}

export function MetricSkeleton() {
  return (
    <div className="rounded-2xl border border-ink-600/10 bg-white p-4">
      <Bone className="mb-2 h-4 w-24" />
      <Bone className="h-8 w-16" />
    </div>
  )
}

export function MetricGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="status" aria-label="Loading metrics">
      {Array.from({ length: count }, (_, i) => (
        <MetricSkeleton key={i} />
      ))}
    </div>
  )
}

export function JobCardSkeleton() {
  return (
    <div className="rounded-2xl border border-ink-600/10 bg-white p-4">
      <div className="mb-3 flex items-start justify-between">
        <Bone className="h-5 w-40" />
        <Bone className="h-6 w-16 rounded-full" />
      </div>
      <Bone className="mb-2 h-4 w-32" />
      <Bone className="mb-4 h-4 w-48" />
      <div className="flex justify-between">
        <Bone className="h-6 w-20" />
        <Bone className="h-6 w-24" />
      </div>
    </div>
  )
}

export function JobListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="status" aria-label="Loading jobs">
      {Array.from({ length: count }, (_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function JobDetailSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading job details">
      <Bone className="h-8 w-2/3" />
      <div className="flex gap-2">
        <Bone className="h-6 w-20 rounded-full" />
        <Bone className="h-6 w-24 rounded-full" />
      </div>
      <div className="rounded-2xl border border-ink-600/10 bg-white p-4">
        <Bone className="mb-2 h-4 w-full" />
        <Bone className="mb-2 h-4 w-full" />
        <Bone className="h-4 w-3/4" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Bone className="h-16" />
        <Bone className="h-16" />
      </div>
    </div>
  )
}

export function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-ink-600/10 bg-white p-3">
      <Bone className="h-10 w-10 shrink-0 rounded-full" />
      <div className="flex-1">
        <Bone className="mb-2 h-4 w-40" />
        <Bone className="h-3 w-24" />
      </div>
      <Bone className="h-6 w-16 rounded-full" />
    </div>
  )
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-2" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <RowSkeleton key={i} />
      ))}
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading profile">
      <div className="flex items-center gap-4">
        <Bone className="h-16 w-16 rounded-full" />
        <div>
          <Bone className="mb-2 h-5 w-40" />
          <Bone className="h-4 w-28" />
        </div>
      </div>
      {Array.from({ length: 4 }, (_, i) => (
        <Bone key={i} className="h-11 w-full" />
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-600/10 bg-white" role="status" aria-label="Loading table">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-4 border-b border-ink-600/10 p-3 last:border-0">
          <Bone className="h-4 w-1/4" />
          <Bone className="h-4 w-1/5" />
          <Bone className="h-4 w-1/6" />
          <Bone className="h-4 w-1/6" />
        </div>
      ))}
    </div>
  )
}
