import { describe, expect, it } from 'vitest'
import { estimatedJobTotal, platformFee, cleanerPayout, listingFee } from './fees'
import { canTransition, assertTransition } from './statusTransitions'
import { applicationsRemainingToday, isRateInRange, rateRangeFor, validateJob, type JobDraft } from './validation'

describe('simulated fee calculations', () => {
  it('computes estimated total = rate × hours × cleaners', () => {
    expect(estimatedJobTotal(40, 3, 1)).toBe(120)
    expect(estimatedJobTotal(55, 4, 2)).toBe(440)
  })
  it('splits 10% platform fee / 90% payout', () => {
    expect(platformFee(200)).toBe(20)
    expect(cleanerPayout(200)).toBe(180)
    expect(platformFee(99.99)).toBe(10)
    expect(cleanerPayout(99.99)).toBe(89.99)
  })
  it('charges a $15 listing fee', () => {
    expect(listingFee()).toBe(15)
  })
})

describe('rate ranges by tier', () => {
  it('enforces published tier ranges', () => {
    expect(rateRangeFor('basic')).toEqual({ min: 30, max: 35 })
    expect(rateRangeFor('standard')).toEqual({ min: 40, max: 45 })
    expect(rateRangeFor('deep')).toEqual({ min: 55, max: 65 })
  })
  it('validates rates inside/outside range', () => {
    expect(isRateInRange('basic', 32)).toBe(true)
    expect(isRateInRange('basic', 36)).toBe(false)
    expect(isRateInRange('deep', 54)).toBe(false)
    expect(isRateInRange('deep', 65)).toBe(true)
  })
})

describe('job validation', () => {
  const valid: JobDraft = {
    title: 'Deep clean condo',
    description: 'Two bedroom condo needing a full deep clean.',
    tier: 'deep',
    neighborhood: 'Brickell',
    address: '1200 Brickell Bay Dr, Apt 803',
    date: '2999-01-01',
    startTime: '09:00',
    estimatedHours: 4,
    cleanersNeeded: 1,
    hourlyRate: 60,
  }
  it('accepts a valid job', () => {
    expect(validateJob(valid)).toEqual([])
  })
  it('rejects past dates, short titles, bad rates and bad hours', () => {
    expect(validateJob({ ...valid, date: '2020-01-01' }).length).toBeGreaterThan(0)
    expect(validateJob({ ...valid, title: 'Hi' }).length).toBeGreaterThan(0)
    expect(validateJob({ ...valid, hourlyRate: 30 })[0]).toMatch(/Deep Cleaning rate/)
    expect(validateJob({ ...valid, estimatedHours: 0 }).length).toBeGreaterThan(0)
    expect(validateJob({ ...valid, cleanersNeeded: 9 }).length).toBeGreaterThan(0)
  })
})

describe('daily application limits (demo plans)', () => {
  it('Basic plan allows 5 per day', () => {
    expect(applicationsRemainingToday('basic', 0)).toBe(5)
    expect(applicationsRemainingToday('basic', 4)).toBe(1)
    expect(applicationsRemainingToday('basic', 5)).toBe(0)
    expect(applicationsRemainingToday('basic', 9)).toBe(0)
  })
  it('Premium plan is unlimited (null)', () => {
    expect(applicationsRemainingToday('premium', 999)).toBeNull()
  })
})

describe('job status transitions', () => {
  it('follows the happy path with the right roles', () => {
    expect(canTransition('draft', 'open', 'employer')).toBe(true)
    expect(canTransition('open', 'assigned', 'employer')).toBe(true)
    expect(canTransition('assigned', 'in_progress', 'cleaner')).toBe(true)
    expect(canTransition('in_progress', 'awaiting_confirmation', 'cleaner')).toBe(true)
    expect(canTransition('awaiting_confirmation', 'completed', 'employer')).toBe(true)
  })
  it('blocks arbitrary or wrong-role transitions', () => {
    expect(canTransition('open', 'completed', 'employer')).toBe(false)
    expect(canTransition('assigned', 'in_progress', 'employer')).toBe(false)
    expect(canTransition('completed', 'open', 'admin')).toBe(false)
    expect(canTransition('in_progress', 'cancelled', 'employer')).toBe(false)
    expect(canTransition('draft', 'assigned', 'employer')).toBe(false)
    expect(canTransition('open', 'cancelled', 'cleaner')).toBe(false)
  })
  it('allows cancellation only where permitted', () => {
    expect(canTransition('draft', 'cancelled', 'employer')).toBe(true)
    expect(canTransition('open', 'cancelled', 'admin')).toBe(true)
    expect(canTransition('assigned', 'cancelled', 'employer')).toBe(true)
  })
  it('assertTransition throws with a readable message', () => {
    expect(() => assertTransition('completed', 'open', 'employer')).toThrow(/Invalid job status change/)
  })
})
