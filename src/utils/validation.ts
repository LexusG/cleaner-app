import { SERVICE_TIERS } from '../constants'
import type { ServiceTier } from '../types'

export function rateRangeFor(tier: ServiceTier): { min: number; max: number } {
  const t = SERVICE_TIERS[tier]
  return { min: t.minRate, max: t.maxRate }
}

export function isRateInRange(tier: ServiceTier, rate: number): boolean {
  const { min, max } = rateRangeFor(tier)
  return rate >= min && rate <= max
}

export interface JobDraft {
  title: string
  description: string
  tier: ServiceTier
  neighborhood: string
  address: string
  date: string
  startTime: string
  estimatedHours: number
  cleanersNeeded: number
  hourlyRate: number
}

export function validateJob(draft: JobDraft): string[] {
  const errors: string[] = []
  if (draft.title.trim().length < 5) errors.push('Title must be at least 5 characters.')
  if (draft.description.trim().length < 20) errors.push('Description must be at least 20 characters.')
  if (!draft.neighborhood) errors.push('Choose a Miami neighborhood.')
  if (draft.address.trim().length < 8) errors.push('Enter a full street address.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) errors.push('Choose a valid date.')
  else if (draft.date < new Date().toISOString().slice(0, 10)) errors.push('Date cannot be in the past.')
  if (!/^\d{2}:\d{2}$/.test(draft.startTime)) errors.push('Choose a start time.')
  if (!(draft.estimatedHours >= 1 && draft.estimatedHours <= 12)) errors.push('Estimated hours must be between 1 and 12.')
  if (!(draft.cleanersNeeded >= 1 && draft.cleanersNeeded <= 5)) errors.push('Cleaners needed must be between 1 and 5.')
  if (!isRateInRange(draft.tier, draft.hourlyRate)) {
    const { min, max } = rateRangeFor(draft.tier)
    errors.push(`${SERVICE_TIERS[draft.tier].label} rate must be between $${min} and $${max} per hour.`)
  }
  return errors
}

/** Basic-plan cleaners may submit at most `limit` applications per calendar day (UI/client enforcement; production needs a trusted backend). */
export function applicationsRemainingToday(
  plan: 'basic' | 'premium',
  usedToday: number,
  basicDailyLimit = 5,
): number | null {
  if (plan === 'premium') return null // unlimited
  return Math.max(0, basicDailyLimit - usedToday)
}
