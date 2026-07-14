import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FirebaseError } from 'firebase/app'
import { login, register, resetPassword } from '../../services/authService'
import { Button, Card, Field, Input } from '../../components/ui'
import { Chompy } from '../../components/Chompy'
import { useToast } from '../../context/ToastContext'

function friendlyAuthError(e: unknown): string {
  if (e instanceof FirebaseError) {
    switch (e.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Email or password is incorrect.'
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.'
      case 'auth/weak-password':
        return 'Password must be at least 6 characters.'
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.'
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.'
    }
  }
  return e instanceof Error ? e.message : 'Something went wrong. Please try again.'
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <div className="mb-6 flex flex-col items-center text-center">
        <Chompy mood="wave" size={90} />
        <h1 className="mt-2 text-2xl font-black text-navy-900">{title}</h1>
        <p className="text-sm text-ink-600">{subtitle}</p>
      </div>
      <Card>{children}</Card>
    </div>
  )
}

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate((location.state as { from?: string })?.from ?? '/', { replace: true })
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Welcome back!" subtitle="Sign in to keep Miami sparkling.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p role="alert" className="rounded-lg bg-coral-100 px-3 py-2 text-sm font-semibold text-coral-600">{error}</p>}
        <Field label="Email">
          <Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <Input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" loading={busy} className="w-full">Sign In</Button>
        <div className="flex justify-between text-sm">
          <Link to="/forgot-password" className="font-bold text-aqua-600 hover:underline">Forgot password?</Link>
          <Link to="/register" className="font-bold text-coral-600 hover:underline">Create account</Link>
        </div>
      </form>
    </AuthShell>
  )
}

export function RegisterPage() {
  const [role, setRole] = useState<'cleaner' | 'employer'>('cleaner')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) return setError('Please enter your name.')
    if (!/^[\d\s()+-]{7,}$/.test(phone)) return setError('Please enter a valid phone number.')
    setBusy(true)
    setError('')
    try {
      await register(email.toLowerCase().trim(), password, name.trim(), phone.trim(), role)
      toast('success', `Welcome to Swept The Job, ${name.split(' ')[0]}! 🐊`)
      navigate(`/${role}/profile`, { replace: true })
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Get started" subtitle="Join Miami's friendliest cleaning marketplace.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p role="alert" className="rounded-lg bg-coral-100 px-3 py-2 text-sm font-semibold text-coral-600">{error}</p>}
        <fieldset>
          <legend className="mb-1 text-sm font-bold text-navy-900">I want to…</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['cleaner', 'Find cleaning work'],
                ['employer', 'Hire a cleaner'],
              ] as const
            ).map(([r, label]) => (
              <label
                key={r}
                className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border-2 px-3 py-2 text-center text-sm font-bold transition-colors ${
                  role === r ? 'border-aqua-600 bg-aqua-50 text-aqua-600' : 'border-ink-600/20 text-ink-600'
                }`}
              >
                <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Full name">
          <Input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Phone">
          <Input type="tel" required autoComplete="tel" placeholder="(305) 555-0123" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="Email">
          <Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" hint="At least 6 characters.">
          <Input type="password" required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" variant="coral" loading={busy} className="w-full">Create account</Button>
        <p className="text-center text-sm">
          Already have an account? <Link to="/login" className="font-bold text-aqua-600 hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  )
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await resetPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="We'll email you a reset link.">
      {sent ? (
        <p role="status" className="rounded-lg bg-lime-100 px-3 py-3 text-sm font-semibold text-lime-600">
          If an account exists for {email}, a reset link is on its way. Check your inbox.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && <p role="alert" className="rounded-lg bg-coral-100 px-3 py-2 text-sm font-semibold text-coral-600">{error}</p>}
          <Field label="Email">
            <Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" loading={busy} className="w-full">Send reset link</Button>
        </form>
      )}
      <p className="mt-4 text-center text-sm">
        <Link to="/login" className="font-bold text-aqua-600 hover:underline">Back to sign in</Link>
      </p>
    </AuthShell>
  )
}
