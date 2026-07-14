import {
  collection,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { AccountStatus, Application, Job, SimulatedTransaction, UserProfile } from '../types'

/** Aggregate counts use getCountFromServer — one read each, never a collection scan. */
export async function getAdminStats() {
  const c = (q: Parameters<typeof getCountFromServer>[0]) =>
    getCountFromServer(q).then((s) => s.data().count)
  const users = collection(db, 'users')
  const jobs = collection(db, 'jobs')
  const txns = collection(db, 'simulatedTransactions')
  const [totalUsers, cleaners, employers, openJobs, assignedJobs, completedJobs, cancelledJobs, applications] =
    await Promise.all([
      c(users),
      c(query(users, where('role', '==', 'cleaner'))),
      c(query(users, where('role', '==', 'employer'))),
      c(query(jobs, where('status', '==', 'open'))),
      c(query(jobs, where('status', 'in', ['assigned', 'in_progress', 'awaiting_confirmation']))),
      c(query(jobs, where('status', '==', 'completed'))),
      c(query(jobs, where('status', '==', 'cancelled'))),
      c(collection(db, 'applications')),
    ])
  const feeSnap = await getDocs(query(txns, orderBy('createdAt', 'desc'), limit(200)))
  let listingFees = 0
  let platformFees = 0
  feeSnap.docs.forEach((d) => {
    const t = d.data() as SimulatedTransaction
    if (t.type === 'listing_fee') listingFees += t.amount
    if (t.type === 'platform_fee') platformFees += t.amount
  })
  return { totalUsers, cleaners, employers, openJobs, assignedJobs, completedJobs, cancelledJobs, applications, listingFees, platformFees }
}

export async function listUsers(max = 50): Promise<UserProfile[]> {
  const snap = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(max)))
  return snap.docs.map((d) => d.data() as UserProfile)
}

export async function searchUsersByEmail(email: string): Promise<UserProfile[]> {
  const snap = await getDocs(query(collection(db, 'users'), where('email', '==', email.toLowerCase().trim()), limit(5)))
  return snap.docs.map((d) => d.data() as UserProfile)
}

/** Application-level disable only. Firebase Auth users cannot be deleted from a browser client. */
export function setUserStatus(uid: string, status: AccountStatus) {
  return updateDoc(doc(db, 'users', uid), { status })
}

export async function listAllJobs(max = 50): Promise<Job[]> {
  const snap = await getDocs(query(collection(db, 'jobs'), orderBy('createdAt', 'desc'), limit(max)))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Job, 'id'>), id: d.id }))
}

export async function listAllApplications(max = 50): Promise<Application[]> {
  const snap = await getDocs(query(collection(db, 'applications'), orderBy('createdAt', 'desc'), limit(max)))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Application, 'id'>), id: d.id }))
}

export async function listAllTransactions(max = 100): Promise<SimulatedTransaction[]> {
  const snap = await getDocs(
    query(collection(db, 'simulatedTransactions'), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map((d) => ({ ...(d.data() as Omit<SimulatedTransaction, 'id'>), id: d.id }))
}

export function adminCancelJob(jobId: string) {
  return updateDoc(doc(db, 'jobs', jobId), { status: 'cancelled' })
}

export async function listPublicCleaners(max = 24): Promise<UserProfile[]> {
  const snap = await getDocs(
    query(
      collection(db, 'users'),
      where('role', '==', 'cleaner'),
      where('status', '==', 'active'),
      limit(max),
    ),
  )
  return snap.docs.map((d) => d.data() as UserProfile)
}
