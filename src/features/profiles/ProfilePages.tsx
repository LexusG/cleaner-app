import { useState, type FormEvent } from 'react'
import { updateProfile, setDemoPlan, type EditableProfile } from '../../services/userService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { Avatar, Button, Card, DemoNote, Field, Input, Select, Textarea } from '../../components/ui'
import { AVAILABILITY_OPTIONS, DEMO_PLANS, LANGUAGE_OPTIONS, MIAMI_NEIGHBORHOODS, SERVICE_TIERS } from '../../constants'
import type { DemoPlan, ServiceTier, UserProfile } from '../../types'

function CheckGroup({ legend, options, value, onChange }: { legend: string; options: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-bold text-navy-900">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o)
          return (
            <label key={o} className={`flex min-h-10 cursor-pointer items-center rounded-full border-2 px-3 text-sm font-bold transition-colors ${on ? 'border-aqua-600 bg-aqua-50 text-aqua-600' : 'border-ink-600/20 text-ink-600'}`}>
              <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className="sr-only" />
              {o}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export function ProfilePage() {
  const { profile } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState<EditableProfile>(() => (profile ? { ...profile } : {}))
  const [busy, setBusy] = useState(false)
  if (!profile) return null
  const isCleaner = profile.role === 'cleaner'

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!profile) return
    setBusy(true)
    try {
      const allowed: EditableProfile = isCleaner
        ? {
            name: form.name, phone: form.phone, photoURL: form.photoURL ?? '', bio: form.bio ?? '',
            experienceYears: Number(form.experienceYears ?? 0), services: form.services ?? [],
            serviceAreas: form.serviceAreas ?? [], availability: form.availability ?? [],
            languages: form.languages ?? [], transportation: form.transportation ?? 'public_transit',
            preferredRate: Number(form.preferredRate ?? 0),
          }
        : {
            name: form.name, phone: form.phone, businessName: form.businessName ?? '',
            employerType: form.employerType ?? 'household', primaryLocation: form.primaryLocation ?? '',
            description: form.description ?? '',
          }
      await updateProfile(profile.uid, allowed)
      toast('success', 'Profile saved! Looking sharp. ✨')
    } catch {
      toast('error', 'Could not save your profile.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-4">
        <Avatar name={profile.name} photoURL={form.photoURL || profile.photoURL} size={64} />
        <div>
          <h1 className="text-2xl font-black text-navy-900">{profile.name}</h1>
          <p className="text-sm capitalize text-ink-600">{profile.role} · {profile.email}</p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><Input required value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Phone"><Input type="tel" required value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          {isCleaner ? (
            <>
              <Field label="Profile image URL (optional)" hint="Paste a link to a photo, or we'll show your initials.">
                <Input type="url" value={form.photoURL ?? ''} onChange={(e) => setForm({ ...form, photoURL: e.target.value })} placeholder="https://…" />
              </Field>
              <Field label="Bio"><Textarea value={form.bio ?? ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell employers about yourself…" /></Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Years of experience"><Input type="number" min={0} max={50} value={form.experienceYears ?? 0} onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })} /></Field>
                <Field label="Preferred rate ($/hr)"><Input type="number" min={0} max={100} value={form.preferredRate ?? 0} onChange={(e) => setForm({ ...form, preferredRate: Number(e.target.value) })} /></Field>
                <Field label="Transportation">
                  <Select value={form.transportation ?? 'public_transit'} onChange={(e) => setForm({ ...form, transportation: e.target.value as UserProfile['transportation'] })}>
                    <option value="own_car">Own car</option>
                    <option value="public_transit">Public transit</option>
                    <option value="rideshare">Rideshare</option>
                    <option value="bike">Bike</option>
                  </Select>
                </Field>
              </div>
              <CheckGroup legend="Services offered" options={Object.values(SERVICE_TIERS).map((t) => t.label)}
                value={(form.services ?? []).map((s) => SERVICE_TIERS[s].label)}
                onChange={(labels) => setForm({ ...form, services: (Object.keys(SERVICE_TIERS) as ServiceTier[]).filter((k) => labels.includes(SERVICE_TIERS[k].label)) })} />
              <CheckGroup legend="Miami service areas" options={MIAMI_NEIGHBORHOODS} value={form.serviceAreas ?? []} onChange={(v) => setForm({ ...form, serviceAreas: v })} />
              <CheckGroup legend="Availability" options={AVAILABILITY_OPTIONS} value={form.availability ?? []} onChange={(v) => setForm({ ...form, availability: v })} />
              <CheckGroup legend="Languages" options={LANGUAGE_OPTIONS} value={form.languages ?? []} onChange={(v) => setForm({ ...form, languages: v })} />
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Business or household name"><Input value={form.businessName ?? ''} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></Field>
                <Field label="Employer type">
                  <Select value={form.employerType ?? 'household'} onChange={(e) => setForm({ ...form, employerType: e.target.value as UserProfile['employerType'] })}>
                    <option value="household">Household</option>
                    <option value="business">Business</option>
                    <option value="property_manager">Property manager</option>
                  </Select>
                </Field>
              </div>
              <Field label="Primary location">
                <Select value={form.primaryLocation ?? ''} onChange={(e) => setForm({ ...form, primaryLocation: e.target.value })}>
                  <option value="">Choose neighborhood…</option>
                  {MIAMI_NEIGHBORHOODS.map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              </Field>
              <Field label="Description"><Textarea value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What kind of spaces do you need cleaned?" /></Field>
            </>
          )}
        </Card>
        <Button type="submit" loading={busy} className="w-full sm:w-auto">Save profile</Button>
      </form>
    </div>
  )
}

export function SettingsPage() {
  const { profile } = useAuth()
  const toast = useToast()
  const [busy, setBusy] = useState<DemoPlan | null>(null)
  if (!profile) return null

  async function choosePlan(plan: DemoPlan) {
    if (!profile) return
    setBusy(plan)
    try {
      await setDemoPlan(profile.uid, plan)
      toast('success', `You're on the ${DEMO_PLANS[plan].label} plan (demo). No charge was made.`)
    } catch {
      toast('error', 'Could not change plan.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-black text-navy-900">Settings</h1>
      <Card>
        <h2 className="font-extrabold text-navy-900">Account</h2>
        <p className="mt-1 text-sm text-ink-600">Signed in as {profile.email} ({profile.role}). Account status: <strong className="capitalize">{profile.status}</strong>.</p>
      </Card>
      {profile.role === 'cleaner' && (
        <Card>
          <h2 className="mb-1 font-extrabold text-navy-900">Subscription plan (demo)</h2>
          <DemoNote className="mb-4" />
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.entries(DEMO_PLANS) as [DemoPlan, (typeof DEMO_PLANS)['basic']][]).map(([key, p]) => {
              const current = (profile.demoPlan ?? 'basic') === key
              return (
                <div key={key} className={`rounded-xl border-2 p-4 ${current ? 'border-aqua-600 bg-aqua-50' : 'border-ink-600/15'}`}>
                  <p className="font-extrabold text-navy-900">{p.label} — ${p.price}/mo</p>
                  <ul className="mt-2 space-y-1 text-sm text-ink-600">
                    {p.perks.map((perk) => <li key={perk}>• {perk}</li>)}
                  </ul>
                  <Button className="mt-3 w-full" variant={current ? 'ghost' : 'primary'} disabled={current} loading={busy === key} onClick={() => choosePlan(key)}>
                    {current ? 'Current plan' : `Switch to ${p.label} (demo)`}
                  </Button>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-xs text-ink-600">
            The Basic daily application limit is enforced in the app. Production billing and hard enforcement require a trusted backend (see docs/FUTURE_INTEGRATIONS.md).
          </p>
        </Card>
      )}
    </div>
  )
}
