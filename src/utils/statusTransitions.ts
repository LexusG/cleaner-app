import type { JobStatus, UserRole } from '../types'

/** Allowed job status transitions, keyed by who may perform them. */
const TRANSITIONS: Record<JobStatus, Partial<Record<JobStatus, UserRole[]>>> = {
  draft: { open: ['employer'], cancelled: ['employer', 'admin'] },
  open: { cancelled: ['employer', 'admin'], assigned: ['employer'] },
  assigned: { in_progress: ['cleaner'], cancelled: ['employer', 'admin'] },
  in_progress: { awaiting_confirmation: ['cleaner'] },
  awaiting_confirmation: { completed: ['employer'] },
  completed: {},
  cancelled: {},
}

export function canTransition(from: JobStatus, to: JobStatus, role: UserRole): boolean {
  return TRANSITIONS[from]?.[to]?.includes(role) ?? false
}

export function assertTransition(from: JobStatus, to: JobStatus, role: UserRole): void {
  if (!canTransition(from, to, role)) {
    throw new Error(`Invalid job status change: ${from} → ${to} (${role})`)
  }
}
