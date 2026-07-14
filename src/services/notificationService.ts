import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { AppNotification, NotificationType } from '../types'

const notifications = collection(db, 'notifications')

export function notify(
  userId: string,
  n: { type: NotificationType; title: string; body: string; link: string },
) {
  return addDoc(notifications, { userId, ...n, read: false, createdAt: serverTimestamp() }).catch(
    // Notifications are best-effort; never block the primary action on them.
    () => undefined,
  )
}

/** Single realtime listener, capped at the latest 20 for the badge + panel. */
export function watchNotifications(
  userId: string,
  cb: (items: AppNotification[]) => void,
): () => void {
  const q = query(
    notifications,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20),
  )
  return onSnapshot(q, (snap) =>
    cb(snap.docs.map((d) => ({ ...(d.data() as Omit<AppNotification, 'id'>), id: d.id }))),
  )
}

export function markRead(id: string) {
  return updateDoc(doc(db, 'notifications', id), { read: true })
}

export async function markAllRead(userId: string) {
  const snap = await getDocs(
    query(notifications, where('userId', '==', userId), where('read', '==', false), limit(50)),
  )
  const batch = writeBatch(db)
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }))
  await batch.commit()
}
