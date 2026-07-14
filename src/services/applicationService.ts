import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { Application, ApplicationStatus, Job, UserProfile } from '../types'
import { applicationsRemainingToday } from '../utils/validation'
import { todayKey } from '../utils/format'
import { notify } from './notificationService'

const apps = collection(db, 'applications')

const fromSnap = (d: QueryDocumentSnapshot): Application => ({
  ...(d.data() as Omit<Application, 'id'>),
  id: d.id,
})

export async function countApplicationsToday(cleanerId: string): Promise<number> {
  const start = new Date(`${todayKey()}T00:00:00`)
  const snap = await getDocs(
    query(apps, where('cleanerId', '==', cleanerId), where('createdAt', '>=', start), limit(25)),
  )
  return snap.size
}

export async function hasApplied(cleanerId: string, jobId: string): Promise<boolean> {
  const snap = await getDocs(
    query(
      apps,
      where('cleanerId', '==', cleanerId),
      where('jobId', '==', jobId),
      where('status', 'in', ['submitted', 'under_review', 'shortlisted', 'accepted']),
      limit(1),
    ),
  )
  return !snap.empty
}

export async function applyToJob(
  cleaner: UserProfile,
  job: Job,
  message: string,
  experienceSummary: string,
  availabilityConfirmed: boolean,
): Promise<void> {
  if (cleaner.role !== 'cleaner') throw new Error('Only cleaners can apply to jobs.')
  if (cleaner.status === 'disabled') throw new Error('Your account is disabled.')
  if (job.status !== 'open') throw new Error('This job is no longer accepting applications.')
  if (job.employerId === cleaner.uid) throw new Error('You cannot apply to your own job.')
  if (!availabilityConfirmed) throw new Error('Please confirm you are available for this job.')
  if (await hasApplied(cleaner.uid, job.id)) throw new Error('You already applied to this job.')

  // Client-side demo-plan limit. Production enforcement needs a trusted backend.
  const plan = cleaner.demoPlan ?? 'basic'
  const remaining = applicationsRemainingToday(plan, await countApplicationsToday(cleaner.uid))
  if (remaining !== null && remaining <= 0) {
    throw new Error('Daily application limit reached on the Basic plan. Upgrade to Premium (demo) for unlimited applications.')
  }

  await runTransaction(db, async (tx) => {
    const jobRef = doc(db, 'jobs', job.id)
    const jobSnap = await tx.get(jobRef)
    if (!jobSnap.exists() || jobSnap.data().status !== 'open') {
      throw new Error('This job is no longer accepting applications.')
    }
    tx.set(doc(apps), {
      jobId: job.id,
      jobTitle: job.title,
      cleanerId: cleaner.uid,
      cleanerName: cleaner.name,
      employerId: job.employerId,
      message,
      experienceSummary,
      availabilityConfirmed,
      status: 'submitted',
      createdAt: serverTimestamp(),
    })
    tx.update(jobRef, { applicantCount: (jobSnap.data().applicantCount ?? 0) + 1 })
  })

  await notify(job.employerId, {
    type: 'application_received',
    title: 'New application',
    body: `${cleaner.name} applied to "${job.title}".`,
    link: `/employer/jobs/${job.id}`,
  })
}

export async function withdrawApplication(app: Application): Promise<void> {
  if (!['submitted', 'under_review', 'shortlisted'].includes(app.status)) {
    throw new Error('This application can no longer be withdrawn.')
  }
  await updateDoc(doc(db, 'applications', app.id), { status: 'withdrawn' })
}

export async function setApplicationStatus(
  app: Application,
  status: Extract<ApplicationStatus, 'under_review' | 'shortlisted' | 'rejected'>,
): Promise<void> {
  await updateDoc(doc(db, 'applications', app.id), { status })
  if (status === 'shortlisted') {
    await notify(app.cleanerId, {
      type: 'application_shortlisted',
      title: 'You were shortlisted!',
      body: `Your application for "${app.jobTitle}" was shortlisted.`,
      link: `/cleaner/applications`,
    })
  } else if (status === 'rejected') {
    await notify(app.cleanerId, {
      type: 'application_rejected',
      title: 'Application update',
      body: `Your application for "${app.jobTitle}" was not selected this time.`,
      link: `/cleaner/applications`,
    })
  }
}

/**
 * Accept a cleaner: transactionally marks the application accepted, assigns the
 * cleaner, moves the job to `assigned`, and rejects every other active application.
 */
export async function acceptApplication(job: Job, accepted: Application): Promise<void> {
  const activeSnap = await getDocs(
    query(
      apps,
      where('jobId', '==', job.id),
      where('status', 'in', ['submitted', 'under_review', 'shortlisted']),
      limit(100),
    ),
  )
  const others = activeSnap.docs.filter((d) => d.id !== accepted.id).map(fromSnap)

  await runTransaction(db, async (tx) => {
    const jobRef = doc(db, 'jobs', job.id)
    const jobSnap = await tx.get(jobRef)
    if (!jobSnap.exists() || jobSnap.data().status !== 'open') {
      throw new Error('This job can no longer be assigned.')
    }
    tx.update(doc(db, 'applications', accepted.id), { status: 'accepted' })
    for (const o of others) tx.update(doc(db, 'applications', o.id), { status: 'rejected' })
    tx.update(jobRef, {
      status: 'assigned',
      assignedCleanerId: accepted.cleanerId,
      assignedCleanerName: accepted.cleanerName,
    })
  })

  await notify(accepted.cleanerId, {
    type: 'application_accepted',
    title: 'You got the job! 🎉',
    body: `You were selected for "${job.title}".`,
    link: `/cleaner/jobs/${job.id}`,
  })
  for (const o of others) {
    await notify(o.cleanerId, {
      type: 'application_rejected',
      title: 'Application update',
      body: `"${job.title}" was assigned to another cleaner.`,
      link: `/cleaner/applications`,
    })
  }
}

export async function listCleanerApplications(cleanerId: string, max = 50): Promise<Application[]> {
  const snap = await getDocs(
    query(apps, where('cleanerId', '==', cleanerId), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map(fromSnap)
}

export async function listJobApplications(jobId: string, max = 100): Promise<Application[]> {
  const snap = await getDocs(
    query(apps, where('jobId', '==', jobId), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map(fromSnap)
}

export async function listEmployerApplications(employerId: string, max = 50): Promise<Application[]> {
  const snap = await getDocs(
    query(apps, where('employerId', '==', employerId), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map(fromSnap)
}
