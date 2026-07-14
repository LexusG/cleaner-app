import type { Timestamp } from 'firebase/firestore'

export type UserRole = 'cleaner' | 'employer' | 'admin'
export type AccountStatus = 'active' | 'disabled'
export type ServiceTier = 'basic' | 'standard' | 'deep'
export type DemoPlan = 'basic' | 'premium'

export type JobStatus =
  | 'draft'
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'awaiting_confirmation'
  | 'completed'
  | 'cancelled'

export type ApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'shortlisted'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'

export type PropertyType = 'apartment' | 'house' | 'condo' | 'office' | 'retail' | 'airbnb'
export type EmployerType = 'household' | 'business' | 'property_manager'

export interface UserProfile {
  uid: string
  role: UserRole
  name: string
  email: string
  phone: string
  status: AccountStatus
  createdAt: Timestamp
  // Cleaner fields
  photoURL?: string
  bio?: string
  experienceYears?: number
  services?: ServiceTier[]
  serviceAreas?: string[]
  availability?: string[]
  languages?: string[]
  transportation?: 'own_car' | 'public_transit' | 'rideshare' | 'bike'
  preferredRate?: number
  demoPlan?: DemoPlan
  // Employer fields
  businessName?: string
  employerType?: EmployerType
  primaryLocation?: string
  description?: string
}

export interface Job {
  id: string
  employerId: string
  employerName: string
  title: string
  description: string
  tier: ServiceTier
  propertyType: PropertyType
  neighborhood: string
  /** Private — only shown to the employer, the assigned cleaner, and admins. */
  address: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  estimatedHours: number
  cleanersNeeded: number
  suppliesProvided: boolean
  specialInstructions: string
  hourlyRate: number
  estimatedTotal: number
  status: JobStatus
  assignedCleanerId: string | null
  assignedCleanerName?: string
  applicantCount: number
  createdAt: Timestamp
}

export interface Application {
  id: string
  jobId: string
  jobTitle: string
  cleanerId: string
  cleanerName: string
  employerId: string
  message: string
  experienceSummary: string
  availabilityConfirmed: boolean
  status: ApplicationStatus
  createdAt: Timestamp
}

export type NotificationType =
  | 'application_received'
  | 'application_shortlisted'
  | 'application_accepted'
  | 'application_rejected'
  | 'job_assigned'
  | 'job_started'
  | 'job_finished'
  | 'job_completed'
  | 'job_cancelled'

export interface AppNotification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  link: string
  read: boolean
  createdAt: Timestamp
}

export interface SavedJob {
  id: string // `${cleanerId}_${jobId}`
  cleanerId: string
  jobId: string
  jobTitle: string
  neighborhood: string
  hourlyRate: number
  date: string
  createdAt: Timestamp
}

export type SimulatedTransactionType = 'listing_fee' | 'platform_fee' | 'cleaner_payout'

export interface SimulatedTransaction {
  id: string
  type: SimulatedTransactionType
  jobId: string
  employerId: string
  cleanerId: string | null
  amount: number
  /** Always true — this marketplace never moves real money in the MVP. */
  simulated: true
  status: 'simulated'
  createdAt: Timestamp
}
