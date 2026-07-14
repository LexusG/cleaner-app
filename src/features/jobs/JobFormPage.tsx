import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createJob, getJob, updateJob, type JobInput } from '../../services/jobService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { Button, Card, DemoNote, ErrorState, Field, Input, Select, Textarea } from '../../components/ui'
import { ProfileSkeleton } from '../../components/skeletons'
import { LISTING_FEE, MIAMI_NEIGHBORHOODS, PROPERTY_TYPES, SERVICE_TIERS } from '../../constants'
import type { PropertyType, ServiceTier } from '../../types'
import { estimatedJobTotal, formatMoney } from '../../utils/fees'
import { rateRangeFor, validateJob } from '../../utils/validation'

const blank: JobInput = {
  title: '',
  description: '',
  tier: 'basic',
  propertyType: 'apartment',
  neighborhood: '',
  address: '',
  date: '',
  startTime: '09:00',
  estimatedHours: 3,
  cleanersNeeded: 1,
  suppliesProvided: true,
  specialInstructions: '',
  hourlyRate: SERVICE_TIERS.basic.minRate,
}

export function JobFormPage() {
  const { jobId } = useParams()
  const { profile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState<JobInput>(blank)
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState<'draft' | 'publish' | null>(null)
  const [loading, setLoading] = useState(!!jobId)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!jobId) return
    getJob(jobId)
      .then((j) => {
        if (!j || j.employerId !== profile?.uid || !['draft', 'open'].includes(j.status)) setNotFound(true)
        else setForm({ ...j })
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [jobId, profile])

  if (loading) return <ProfileSkeleton />
  if (notFound) return <ErrorState message="This job can't be edited." />

  const range = rateRangeFor(form.tier)
  const total = estimatedJobTotal(form.hourlyRate, form.estimatedHours, form.cleanersNeeded)

  function set<K extends keyof JobInput>(key: K, value: JobInput[K]) {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'tier') {
        // Selecting a tier suggests its allowed rate range.
        const r = rateRangeFor(value as ServiceTier)
        if (next.hourlyRate < r.min || next.hourlyRate > r.max) next.hourlyRate = r.min
      }
      return next
    })
  }

  async function submit(e: FormEvent, publish: boolean) {
    e.preventDefault()
    if (!profile) return
    const errs = validateJob(form)
    setErrors(errs)
    if (errs.length) return
    setBusy(publish ? 'publish' : 'draft')
    try {
      if (jobId) {
        await updateJob(jobId, form)
        toast('success', 'Job updated.')
        navigate(`/employer/jobs/${jobId}`)
      } else {
        const id = await createJob(profile.uid, profile.businessName || profile.name, form, publish)
        toast('success', publish ? 'Job published! Cleaners can now apply. 🐊' : 'Draft saved.')
        navigate(`/employer/jobs/${id}`)
      }
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Could not save the job.'])
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-black text-navy-900">{jobId ? 'Edit job' : 'Post a job'}</h1>
      <form onSubmit={(e) => submit(e, true)} className="space-y-4" noValidate>
        {errors.length > 0 && (
          <ul role="alert" className="space-y-1 rounded-xl bg-coral-100 p-3 text-sm font-semibold text-coral-600">
            {errors.map((e) => <li key={e}>• {e}</li>)}
          </ul>
        )}
        <Card className="space-y-4">
          <Field label="Job title">
            <Input required value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Deep clean for 2BR Brickell condo" />
          </Field>
          <Field label="Description" hint="What needs cleaning? Rooms, size, current condition…">
            <Textarea required value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Service tier" hint={`${SERVICE_TIERS[form.tier].blurb}`}>
              <Select value={form.tier} onChange={(e) => set('tier', e.target.value as ServiceTier)}>
                {Object.entries(SERVICE_TIERS).map(([k, t]) => (
                  <option key={k} value={k}>{t.label} (${t.minRate}–${t.maxRate}/hr)</option>
                ))}
              </Select>
            </Field>
            <Field label={`Hourly rate ($${range.min}–$${range.max})`}>
              <Input type="number" min={range.min} max={range.max} step={1} value={form.hourlyRate} onChange={(e) => set('hourlyRate', Number(e.target.value))} />
            </Field>
            <Field label="Property type">
              <Select value={form.propertyType} onChange={(e) => set('propertyType', e.target.value as PropertyType)}>
                {Object.entries(PROPERTY_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select>
            </Field>
            <Field label="Neighborhood">
              <Select required value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)}>
                <option value="">Choose…</option>
                {MIAMI_NEIGHBORHOODS.map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Street address" hint="Kept private — only the hired cleaner sees this.">
            <Input required value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="1200 Brickell Bay Dr, Apt 803" />
          </Field>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Date">
              <Input type="date" required value={form.date} onChange={(e) => set('date', e.target.value)} />
            </Field>
            <Field label="Start time">
              <Input type="time" required value={form.startTime} onChange={(e) => set('startTime', e.target.value)} />
            </Field>
            <Field label="Est. hours">
              <Input type="number" min={1} max={12} value={form.estimatedHours} onChange={(e) => set('estimatedHours', Number(e.target.value))} />
            </Field>
            <Field label="Cleaners">
              <Input type="number" min={1} max={5} value={form.cleanersNeeded} onChange={(e) => set('cleanersNeeded', Number(e.target.value))} />
            </Field>
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.suppliesProvided} onChange={(e) => set('suppliesProvided', e.target.checked)} className="h-5 w-5 accent-aqua-600" />
            I'll provide cleaning supplies
          </label>
          <Field label="Special instructions (optional)">
            <Textarea value={form.specialInstructions} onChange={(e) => set('specialInstructions', e.target.value)} placeholder="Gate code, parking, pets…" />
          </Field>
        </Card>

        <Card>
          <div className="flex items-baseline justify-between">
            <span className="font-bold text-ink-600">Estimated job total</span>
            <span className="text-xl font-black text-navy-900">{formatMoney(total)}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-sm">
            <span className="font-bold text-ink-600">Listing fee (simulated)</span>
            <span className="font-bold text-coral-600">{formatMoney(LISTING_FEE)}</span>
          </div>
          <DemoNote className="mt-3" />
        </Card>

        <div className="flex gap-2">
          {(!jobId || form.title) && (
            <>
              {!jobId && (
                <Button type="button" variant="ghost" loading={busy === 'draft'} onClick={(e) => submit(e as unknown as FormEvent, false)} className="flex-1">
                  Save draft
                </Button>
              )}
              <Button type="submit" loading={busy === 'publish'} className="flex-1">
                {jobId ? 'Save changes' : `Publish (${formatMoney(LISTING_FEE)} demo fee)`}
              </Button>
            </>
          )}
        </div>
      </form>
    </div>
  )
}
