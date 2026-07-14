import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import type { UserRole } from '../types'

export async function register(
  email: string,
  password: string,
  name: string,
  phone: string,
  role: Exclude<UserRole, 'admin'>,
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid,
    role,
    name,
    email,
    phone,
    status: 'active',
    ...(role === 'cleaner' ? { demoPlan: 'basic', services: [], serviceAreas: [] } : {}),
    createdAt: serverTimestamp(),
  })
  return cred.user
}

export function login(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password)
}

export function logout() {
  return signOut(auth)
}

export function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email)
}
