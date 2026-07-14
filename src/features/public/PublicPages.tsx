import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Sparkles, ShieldCheck, Clock3, MapPin, BadgeCheck } from 'lucide-react'
import { Chompy } from '../../components/Chompy'
import { Card, Avatar, DemoNote } from '../../components/ui'
import { DEMO_PLANS, SERVICE_TIERS, LISTING_FEE } from '../../constants'
import { listPublicCleaners } from '../../services/adminService'
import type { UserProfile, ServiceTier } from '../../types'
import { ListSkeleton } from '../../components/skeletons'
import { formatMoney } from '../../utils/fees'

export function HomePage() {
  return (
    <>
      <section className="bg-navy-950 px-4 py-16 text-center text-sand-50">
        <div className="mx-auto max-w-3xl">
          <div className="mb-4 flex justify-center"><Chompy mood="wave" size={130} /></div>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl">
            Miami's cleaning jobs, <span className="text-aqua-400">swept</span> into one place.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-sand-100/80">
            Employers post cleaning jobs in minutes. Trusted local cleaners apply, get hired, and get to work — from Brickell to the Beach.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/register" className="rounded-xl bg-coral-500 px-6 py-3.5 font-bold text-white hover:bg-coral-600">
              I'm a cleaner — find work
            </Link>
            <Link to="/register" className="rounded-xl bg-aqua-600 px-6 py-3.5 font-bold text-white hover:bg-aqua-500">
              I need a cleaner
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="mb-8 text-center text-2xl font-black text-navy-900">Why Swept The Job?</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MapPin, title: 'Miami-first', body: 'Jobs organized by neighborhood, from Wynwood to Kendall.' },
            { icon: Clock3, title: 'Fast matching', body: 'Post a job and start reviewing applicants the same day.' },
            { icon: ShieldCheck, title: 'Clear rates', body: 'Transparent hourly tiers — no haggling, no surprises.' },
            { icon: Sparkles, title: 'Friendly workflow', body: 'From application to completion, every step is tracked.' },
          ].map((f) => (
            <Card key={f.title}>
              <f.icon size={26} className="mb-2 text-aqua-600" aria-hidden />
              <h3 className="font-extrabold text-navy-900">{f.title}</h3>
              <p className="mt-1 text-sm text-ink-600">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>
      <section className="bg-sand-100 px-4 py-14">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-8 text-center text-2xl font-black text-navy-900">Service tiers</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {(Object.entries(SERVICE_TIERS) as [ServiceTier, (typeof SERVICE_TIERS)[ServiceTier]][]).map(([key, t]) => (
              <Card key={key} className="text-center">
                <h3 className="font-extrabold text-navy-900">{t.label}</h3>
                <p className="my-2 text-2xl font-black text-aqua-600">${t.minRate}–${t.maxRate}<span className="text-sm font-bold text-ink-600">/hr</span></p>
                <p className="text-sm text-ink-600">{t.blurb}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function HowItWorksPage() {
  const steps = {
    employer: ['Create a free account', `Post your job (simulated ${formatMoney(LISTING_FEE)} listing fee)`, 'Review applicants and pick your cleaner', 'Confirm completion when the work is done'],
    cleaner: ['Create your profile with services and areas', 'Browse open jobs across Miami', 'Apply with a short message', 'Get selected, do great work, build your history'],
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-10 text-center text-3xl font-black text-navy-900">How it works</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {(['employer', 'cleaner'] as const).map((who) => (
          <Card key={who}>
            <h2 className="mb-4 text-xl font-extrabold capitalize text-navy-900">For {who}s</h2>
            <ol className="space-y-3">
              {steps[who].map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-aqua-600 text-sm font-black text-white">{i + 1}</span>
                  <span className="pt-0.5 text-sm font-semibold text-ink-900">{s}</span>
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>
      <div className="mt-8"><DemoNote /></div>
    </div>
  )
}

export function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-center text-3xl font-black text-navy-900">Pricing preview</h1>
      <p className="mx-auto mt-2 max-w-lg text-center text-ink-600">
        These are the planned prices. During the MVP everything is free and clearly simulated.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {(Object.entries(DEMO_PLANS) as [string, (typeof DEMO_PLANS)['basic']][]).map(([key, p]) => (
          <Card key={key} className={key === 'premium' ? 'border-2 border-aqua-500' : ''}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-navy-900">Cleaner {p.label}</h2>
              {key === 'premium' && <BadgeCheck className="text-aqua-600" aria-label="Featured plan" />}
            </div>
            <p className="my-3 text-3xl font-black text-navy-900">${p.price}<span className="text-sm font-bold text-ink-600">/mo</span></p>
            <ul className="space-y-2 text-sm text-ink-900">
              {p.perks.map((perk) => (
                <li key={perk} className="flex gap-2"><Sparkles size={16} className="mt-0.5 shrink-0 text-lime-600" aria-hidden />{perk}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <h2 className="text-xl font-extrabold text-navy-900">Employers</h2>
        <p className="mt-2 text-sm text-ink-900">
          {formatMoney(LISTING_FEE)} per published job listing, plus a 10% platform fee on completed jobs (cleaners receive 90%).
        </p>
      </Card>
      <div className="mt-8"><DemoNote /></div>
    </div>
  )
}

export function FindCleanersPage() {
  const [cleaners, setCleaners] = useState<UserProfile[] | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    listPublicCleaners().then(setCleaners).catch(() => setError(true))
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-black text-navy-900">Find cleaners</h1>
      <p className="mt-1 text-ink-600">Meet the professionals keeping Miami spotless.</p>
      <div className="mt-8">
        {error && <p className="text-ink-600">Sign in to browse cleaner profiles.</p>}
        {!error && cleaners === null && <ListSkeleton />}
        {cleaners?.length === 0 && <p className="text-ink-600">No cleaner profiles yet — be the first to join!</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cleaners?.map((c) => (
            <Card key={c.uid} interactive>
              <div className="flex items-center gap-3">
                <Avatar name={c.name} photoURL={c.photoURL} size={48} />
                <div>
                  <h2 className="font-extrabold text-navy-900">{c.name}</h2>
                  {c.demoPlan === 'premium' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-aqua-100 px-2 py-0.5 text-xs font-bold text-aqua-600">
                      <BadgeCheck size={12} aria-hidden /> Featured
                    </span>
                  )}
                </div>
              </div>
              {c.bio && <p className="mt-3 line-clamp-2 text-sm text-ink-600">{c.bio}</p>}
              <p className="mt-2 text-xs font-bold text-ink-600">
                {(c.serviceAreas ?? []).slice(0, 3).join(' · ') || 'Miami'}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
