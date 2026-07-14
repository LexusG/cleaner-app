// Simulated money movement only. Nothing here charges anyone — every record is
// written with `simulated: true` and surfaced with a demo disclaimer in the UI.
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { Job, SimulatedTransaction } from '../types'
import { cleanerPayout, listingFee, platformFee } from '../utils/fees'

const txns = collection(db, 'simulatedTransactions')

export function recordListingFee(jobId: string, employerId: string) {
  return addDoc(txns, {
    type: 'listing_fee',
    jobId,
    employerId,
    cleanerId: null,
    amount: listingFee(),
    simulated: true,
    status: 'simulated',
    createdAt: serverTimestamp(),
  })
}

/** Called when an employer confirms completion: records the simulated platform fee and cleaner payout. */
export async function recordCompletionTransactions(job: Job) {
  await addDoc(txns, {
    type: 'platform_fee',
    jobId: job.id,
    employerId: job.employerId,
    cleanerId: job.assignedCleanerId,
    amount: platformFee(job.estimatedTotal),
    simulated: true,
    status: 'simulated',
    createdAt: serverTimestamp(),
  })
  await addDoc(txns, {
    type: 'cleaner_payout',
    jobId: job.id,
    employerId: job.employerId,
    cleanerId: job.assignedCleanerId,
    amount: cleanerPayout(job.estimatedTotal),
    simulated: true,
    status: 'simulated',
    createdAt: serverTimestamp(),
  })
}

export async function listTransactionsFor(
  field: 'employerId' | 'cleanerId',
  uid: string,
  max = 50,
): Promise<SimulatedTransaction[]> {
  const snap = await getDocs(
    query(txns, where(field, '==', uid), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map((d) => ({ ...(d.data() as Omit<SimulatedTransaction, 'id'>), id: d.id }))
}
