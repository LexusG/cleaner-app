import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { Job, SavedJob } from '../types'

const savedId = (cleanerId: string, jobId: string) => `${cleanerId}_${jobId}`

export function saveJob(cleanerId: string, job: Job) {
  return setDoc(doc(db, 'savedJobs', savedId(cleanerId, job.id)), {
    cleanerId,
    jobId: job.id,
    jobTitle: job.title,
    neighborhood: job.neighborhood,
    hourlyRate: job.hourlyRate,
    date: job.date,
    createdAt: serverTimestamp(),
  })
}

export function unsaveJob(cleanerId: string, jobId: string) {
  return deleteDoc(doc(db, 'savedJobs', savedId(cleanerId, jobId)))
}

export async function isJobSaved(cleanerId: string, jobId: string): Promise<boolean> {
  return (await getDoc(doc(db, 'savedJobs', savedId(cleanerId, jobId)))).exists()
}

export async function listSavedJobs(cleanerId: string, max = 30): Promise<SavedJob[]> {
  const snap = await getDocs(
    query(
      collection(db, 'savedJobs'),
      where('cleanerId', '==', cleanerId),
      orderBy('createdAt', 'desc'),
      limit(max),
    ),
  )
  return snap.docs.map((d) => ({ ...(d.data() as Omit<SavedJob, 'id'>), id: d.id }))
}
