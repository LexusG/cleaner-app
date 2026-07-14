import { doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import type { DemoPlan, UserProfile } from '../types'

export async function getUser(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export function watchUser(uid: string, cb: (u: UserProfile | null) => void): () => void {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => cb(snap.exists() ? (snap.data() as UserProfile) : null),
    () => cb(null),
  )
}

/** Only fields the security rules allow the owner to change. Never role or status. */
export type EditableProfile = Partial<
  Pick<
    UserProfile,
    | 'name'
    | 'phone'
    | 'photoURL'
    | 'bio'
    | 'experienceYears'
    | 'services'
    | 'serviceAreas'
    | 'availability'
    | 'languages'
    | 'transportation'
    | 'preferredRate'
    | 'businessName'
    | 'employerType'
    | 'primaryLocation'
    | 'description'
  >
>

export function updateProfile(uid: string, data: EditableProfile) {
  return updateDoc(doc(db, 'users', uid), data)
}

export function setDemoPlan(uid: string, demoPlan: DemoPlan) {
  return updateDoc(doc(db, 'users', uid), { demoPlan })
}
