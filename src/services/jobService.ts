import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { Job, JobStatus, ServiceTier, UserRole } from '../types'
import { assertTransition } from '../utils/statusTransitions'
import { estimatedJobTotal } from '../utils/fees'
import { validateJob, type JobDraft } from '../utils/validation'
import { recordListingFee } from './simulatedPaymentService'

const jobs = collection(db, 'jobs')

export const PAGE_SIZE = 12

const fromSnap = (d: QueryDocumentSnapshot): Job => ({ ...(d.data() as Omit<Job, 'id'>), id: d.id })

export interface JobInput extends JobDraft {
  propertyType: Job['propertyType']
  suppliesProvided: boolean
  specialInstructions: string
}

export async function createJob(
  employerId: string,
  employerName: string,
  input: JobInput,
  publish: boolean,
): Promise<string> {
  const errors = validateJob(input)
  if (errors.length) throw new Error(errors[0])
  const ref = await addDoc(jobs, {
    ...input,
    employerId,
    employerName,
    estimatedTotal: estimatedJobTotal(input.hourlyRate, input.estimatedHours, input.cleanersNeeded),
    status: publish ? 'open' : 'draft',
    assignedCleanerId: null,
    applicantCount: 0,
    createdAt: serverTimestamp(),
  })
  if (publish) await recordListingFee(ref.id, employerId)
  return ref.id
}

export async function updateJob(jobId: string, input: JobInput): Promise<void> {
  const errors = validateJob(input)
  if (errors.length) throw new Error(errors[0])
  await updateDoc(doc(db, 'jobs', jobId), {
    ...input,
    estimatedTotal: estimatedJobTotal(input.hourlyRate, input.estimatedHours, input.cleanersNeeded),
  })
}

export async function getJob(jobId: string): Promise<Job | null> {
  const snap = await getDoc(doc(db, 'jobs', jobId))
  return snap.exists() ? ({ ...(snap.data() as Omit<Job, 'id'>), id: snap.id }) : null
}

export interface JobFilters {
  tier?: ServiceTier
  neighborhood?: string
  propertyType?: Job['propertyType']
  sort?: 'newest' | 'rate_desc' | 'date_asc'
}

/** Paginated open-jobs query for the marketplace. Never loads the whole collection. */
export async function listOpenJobs(
  filters: JobFilters,
  cursor?: QueryDocumentSnapshot,
): Promise<{ jobs: Job[]; cursor?: QueryDocumentSnapshot }> {
  const constraints: QueryConstraint[] = [where('status', '==', 'open')]
  if (filters.tier) constraints.push(where('tier', '==', filters.tier))
  if (filters.neighborhood) constraints.push(where('neighborhood', '==', filters.neighborhood))
  if (filters.propertyType) constraints.push(where('propertyType', '==', filters.propertyType))
  if (filters.sort === 'rate_desc') constraints.push(orderBy('hourlyRate', 'desc'))
  else if (filters.sort === 'date_asc') constraints.push(orderBy('date', 'asc'))
  else constraints.push(orderBy('createdAt', 'desc'))
  if (cursor) constraints.push(startAfter(cursor))
  constraints.push(limit(PAGE_SIZE))
  const snap = await getDocs(query(jobs, ...constraints))
  return {
    jobs: snap.docs.map(fromSnap),
    cursor: snap.docs.length === PAGE_SIZE ? snap.docs[snap.docs.length - 1] : undefined,
  }
}

export async function listEmployerJobs(employerId: string, max = 50): Promise<Job[]> {
  const snap = await getDocs(
    query(jobs, where('employerId', '==', employerId), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map(fromSnap)
}

export async function listCleanerJobs(cleanerId: string, max = 50): Promise<Job[]> {
  const snap = await getDocs(
    query(jobs, where('assignedCleanerId', '==', cleanerId), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map(fromSnap)
}

/** Validated status change. Throws if the transition is not allowed for this role. */
export async function changeJobStatus(job: Job, to: JobStatus, role: UserRole): Promise<void> {
  assertTransition(job.status, to, role)
  await updateDoc(doc(db, 'jobs', job.id), { status: to })
  if (to === 'open') await recordListingFee(job.id, job.employerId)
}
