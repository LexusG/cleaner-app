import { LISTING_FEE, PLATFORM_FEE_RATE } from '../constants'

const round2 = (n: number) => Math.round(n * 100) / 100

export function estimatedJobTotal(hourlyRate: number, hours: number, cleaners: number): number {
  return round2(hourlyRate * hours * cleaners)
}

export function platformFee(total: number): number {
  return round2(total * PLATFORM_FEE_RATE)
}

export function cleanerPayout(total: number): number {
  return round2(total - platformFee(total))
}

export function listingFee(): number {
  return LISTING_FEE
}

export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}
