import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Loader2 } from 'lucide-react'
import { DEMO_DISCLAIMER } from '../../constants'
import type { ApplicationStatus, JobStatus } from '../../types'
import { APPLICATION_STATUS_LABELS, JOB_STATUS_LABELS } from '../../constants'

/* ---------- Button ---------- */
type Variant = 'primary' | 'secondary' | 'coral' | 'ghost' | 'danger'
const variants: Record<Variant, string> = {
  primary: 'bg-aqua-600 text-white hover:bg-aqua-500 active:scale-[0.98]',
  secondary: 'bg-navy-900 text-white hover:bg-navy-800 active:scale-[0.98]',
  coral: 'bg-coral-500 text-white hover:bg-coral-600 active:scale-[0.98]',
  ghost: 'bg-transparent text-navy-900 hover:bg-sand-100 border border-ink-600/25',
  danger: 'bg-white text-coral-600 border border-coral-500 hover:bg-coral-100',
}

export function Button({
  variant = 'primary',
  loading,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

/* ---------- Form fields ---------- */
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-navy-900">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-600">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-semibold text-coral-600">{error}</span>}
    </label>
  )
}

const inputClass =
  'w-full min-h-11 rounded-xl border border-ink-600/25 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-aqua-500'

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ''}`} />
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputClass} min-h-24 ${props.className ?? ''}`} />
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputClass} ${props.className ?? ''}`} />
}

/* ---------- Card ---------- */
export function Card({ children, className = '', interactive = false }: { children: ReactNode; className?: string; interactive?: boolean }) {
  return (
    <div
      className={`rounded-2xl border border-ink-600/10 bg-white p-4 shadow-sm ${
        interactive ? 'transition-shadow hover:shadow-md' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

/* ---------- Status badges (label + color, never color alone) ---------- */
const jobStatusStyles: Record<JobStatus, string> = {
  draft: 'bg-sand-100 text-ink-600',
  open: 'bg-lime-100 text-lime-600',
  assigned: 'bg-aqua-100 text-aqua-600',
  in_progress: 'bg-navy-900 text-white',
  awaiting_confirmation: 'bg-coral-100 text-coral-600',
  completed: 'bg-lime-100 text-lime-600',
  cancelled: 'bg-coral-100 text-coral-600',
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${jobStatusStyles[status]}`}>
      {JOB_STATUS_LABELS[status]}
    </span>
  )
}

const appStatusStyles: Record<ApplicationStatus, string> = {
  submitted: 'bg-aqua-100 text-aqua-600',
  under_review: 'bg-sand-100 text-ink-600',
  shortlisted: 'bg-lime-100 text-lime-600',
  accepted: 'bg-lime-500 text-white',
  rejected: 'bg-coral-100 text-coral-600',
  withdrawn: 'bg-sand-100 text-ink-600',
}

export function AppStatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${appStatusStyles[status]}`}>
      {APPLICATION_STATUS_LABELS[status]}
    </span>
  )
}

/* ---------- Modal (accessible dialog) ---------- */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="pop-in m-auto w-[min(92vw,32rem)] rounded-2xl p-0 shadow-xl backdrop:bg-navy-950/50"
    >
      <div className="p-5">
        <h2 className="mb-3 text-lg font-extrabold text-navy-900">{title}</h2>
        {children}
      </div>
    </dialog>
  )
}

/* ---------- Avatar ---------- */
export function Avatar({ name, photoURL, size = 40 }: { name: string; photoURL?: string; size?: number }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
  if (photoURL) {
    return <img src={photoURL} alt={name} width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />
  }
  return (
    <span
      aria-hidden
      className="inline-flex items-center justify-center rounded-full bg-navy-900 font-extrabold text-aqua-400"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {letters || '?'}
    </span>
  )
}

/* ---------- Demo disclaimer ---------- */
export function DemoNote({ className = '' }: { className?: string }) {
  return (
    <p className={`rounded-lg bg-sand-100 px-3 py-2 text-xs font-semibold text-ink-600 ${className}`}>
      🔒 {DEMO_DISCLAIMER}
    </p>
  )
}

/* ---------- Empty / error states ---------- */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-coral-500/30 bg-coral-100/50 p-6 text-center">
      <p className="mb-3 font-semibold text-coral-600">{message}</p>
      {onRetry && (
        <Button variant="coral" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
