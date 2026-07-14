import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { QueryDocumentSnapshot } from 'firebase/firestore'
import { SlidersHorizontal } from 'lucide-react'
import { listOpenJobs, type JobFilters } from '../../services/jobService'
import type { Job, PropertyType, ServiceTier } from '../../types'
import { JobCard } from './JobCard'
import { JobListSkeleton } from '../../components/skeletons'
import { Button, ErrorState, Input, Select } from '../../components/ui'
import { ChompyState } from '../../components/Chompy'
import { MIAMI_NEIGHBORHOODS, PROPERTY_TYPES, SERVICE_TIERS } from '../../constants'
import { useAuth } from '../../context/AuthContext'

/** Marketplace for cleaners (also used read-only for the public /jobs route). */
export function FindJobsPage() {
  const { profile } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [cursor, setCursor] = useState<QueryDocumentSnapshot | undefined>()
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [filters, setFilters] = useState<JobFilters & { maxHours?: number; date?: string }>({ sort: 'newest' })
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Debounced client-side text search over the already-fetched page (keeps reads low).
  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setDebounced(search.toLowerCase()), 300)
    return () => clearTimeout(debounceRef.current)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const res = await listOpenJobs(filters)
      setJobs(res.jobs)
      setCursor(res.cursor)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    void load()
  }, [load])

  async function loadMore() {
    if (!cursor) return
    setLoadingMore(true)
    try {
      const res = await listOpenJobs(filters, cursor)
      setJobs((j) => [...j, ...res.jobs])
      setCursor(res.cursor)
    } catch {
      setError(true)
    } finally {
      setLoadingMore(false)
    }
  }

  const visible = useMemo(
    () =>
      jobs.filter((j) => {
        if (debounced && !`${j.title} ${j.description} ${j.neighborhood}`.toLowerCase().includes(debounced)) return false
        if (filters.date && j.date !== filters.date) return false
        if (filters.maxHours && j.estimatedHours > filters.maxHours) return false
        return true
      }),
    [jobs, debounced, filters.date, filters.maxHours],
  )

  const base = profile?.role === 'cleaner' ? '/cleaner/jobs' : '/jobs'

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-navy-900">Find jobs</h1>
        <Button variant="ghost" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
          <SlidersHorizontal size={16} aria-hidden /> Filters
        </Button>
      </div>

      <div className="mb-4 flex flex-col gap-3">
        <Input
          type="search"
          placeholder="Search title, description, neighborhood…"
          aria-label="Search jobs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {showFilters && (
          <div className="slide-up grid grid-cols-2 gap-2 rounded-2xl border border-ink-600/10 bg-white p-3 sm:grid-cols-3 lg:grid-cols-6">
            <Select aria-label="Service tier" value={filters.tier ?? ''} onChange={(e) => setFilters({ ...filters, tier: (e.target.value || undefined) as ServiceTier | undefined })}>
              <option value="">All tiers</option>
              {Object.entries(SERVICE_TIERS).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
            </Select>
            <Select aria-label="Neighborhood" value={filters.neighborhood ?? ''} onChange={(e) => setFilters({ ...filters, neighborhood: e.target.value || undefined })}>
              <option value="">All areas</option>
              {MIAMI_NEIGHBORHOODS.map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
            <Select aria-label="Property type" value={filters.propertyType ?? ''} onChange={(e) => setFilters({ ...filters, propertyType: (e.target.value || undefined) as PropertyType | undefined })}>
              <option value="">All properties</option>
              {Object.entries(PROPERTY_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </Select>
            <Input type="date" aria-label="Job date" value={filters.date ?? ''} onChange={(e) => setFilters({ ...filters, date: e.target.value || undefined })} />
            <Select aria-label="Max duration" value={filters.maxHours ?? ''} onChange={(e) => setFilters({ ...filters, maxHours: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Any duration</option>
              <option value="3">Up to 3h</option>
              <option value="6">Up to 6h</option>
              <option value="9">Up to 9h</option>
            </Select>
            <Select aria-label="Sort" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as JobFilters['sort'] })}>
              <option value="newest">Newest</option>
              <option value="rate_desc">Highest pay</option>
              <option value="date_asc">Soonest date</option>
            </Select>
          </div>
        )}
      </div>

      {loading && <JobListSkeleton />}
      {error && !loading && <ErrorState message="Couldn't load jobs. You may be offline." onRetry={load} />}
      {!loading && !error && visible.length === 0 && (
        <ChompyState
          mood="sleepy"
          title="No jobs match right now"
          message="Chompy swept the whole board and came up empty. Try widening your filters, or check back soon — new jobs post daily."
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {!loading && visible.map((j) => <JobCard key={j.id} job={j} to={`${base}/${j.id}`} />)}
      </div>
      {cursor && !loading && (
        <div className="mt-5 text-center">
          <Button variant="ghost" loading={loadingMore} onClick={loadMore}>Load more jobs</Button>
        </div>
      )}
    </div>
  )
}
