import type { ServiceTier, JobStatus, ApplicationStatus, PropertyType, DemoPlan } from '../types'

export const SERVICE_TIERS: Record<
  ServiceTier,
  { label: string; minRate: number; maxRate: number; blurb: string }
> = {
  basic: { label: 'Basic Cleaning', minRate: 30, maxRate: 35, blurb: 'Dusting, vacuuming, surfaces, tidy-up.' },
  standard: { label: 'Standard Cleaning', minRate: 40, maxRate: 45, blurb: 'Basic plus kitchens, bathrooms, floors.' },
  deep: { label: 'Deep Cleaning', minRate: 55, maxRate: 65, blurb: 'Detailed top-to-bottom, appliances, baseboards.' },
}

export const MIAMI_NEIGHBORHOODS = [
  'Brickell',
  'Downtown Miami',
  'Wynwood',
  'Little Havana',
  'Coconut Grove',
  'Coral Gables',
  'Miami Beach',
  'North Beach',
  'Edgewater',
  'Midtown',
  'Design District',
  'Little Haiti',
  'Allapattah',
  'Kendall',
  'Doral',
  'Hialeah',
  'Aventura',
  'Key Biscayne',
] as const

export const PROPERTY_TYPES: Record<PropertyType, string> = {
  apartment: 'Apartment',
  house: 'House',
  condo: 'Condo',
  office: 'Office',
  retail: 'Retail',
  airbnb: 'Vacation rental',
}

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  draft: 'Draft',
  open: 'Open',
  assigned: 'Assigned',
  in_progress: 'In progress',
  awaiting_confirmation: 'Awaiting confirmation',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Submitted',
  under_review: 'Under review',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

export const LISTING_FEE = 15
export const PLATFORM_FEE_RATE = 0.1

export const DEMO_PLANS: Record<
  DemoPlan,
  { label: string; price: number; dailyApplications: number | null; perks: string[] }
> = {
  basic: {
    label: 'Basic',
    price: 4.99,
    dailyApplications: 5,
    perks: ['5 applications per day', 'Daily job alert preference', 'Standard profile placement'],
  },
  premium: {
    label: 'Premium',
    price: 12.99,
    dailyApplications: null,
    perks: ['Unlimited applications', 'Instant alert preference', 'Featured profile badge'],
  },
}

export const AVAILABILITY_OPTIONS = [
  'Weekday mornings',
  'Weekday afternoons',
  'Weekday evenings',
  'Weekends',
] as const

export const LANGUAGE_OPTIONS = ['English', 'Spanish', 'Haitian Creole', 'Portuguese'] as const

export const DEMO_DISCLAIMER = 'Demo only — no real payment has been collected or transferred.'
