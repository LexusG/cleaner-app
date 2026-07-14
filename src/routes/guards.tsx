import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types'
import { ListSkeleton } from '../components/skeletons'
import { ChompyState } from '../components/Chompy'
import { logout } from '../services/authService'
import { Button } from '../components/ui'

function LoadingShell() {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <ListSkeleton count={4} />
    </div>
  )
}

/** Requires a signed-in, non-disabled account. */
export function ProtectedRoute() {
  const { firebaseUser, profile, loading } = useAuth()
  const location = useLocation()
  if (loading) return <LoadingShell />
  if (!firebaseUser) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (!profile) return <LoadingShell />
  if (profile.status === 'disabled') {
    return (
      <div className="mx-auto max-w-md p-6 pt-16">
        <ChompyState
          mood="oops"
          title="Account disabled"
          message="Your account has been disabled by an administrator. Contact support@sweptthejob.com if you believe this is a mistake."
          action={<Button variant="ghost" onClick={() => logout()}>Sign out</Button>}
        />
      </div>
    )
  }
  return <Outlet />
}

/** Requires a specific role; others are bounced to their own home. */
export function RoleRoute({ role }: { role: UserRole }) {
  const { profile, loading } = useAuth()
  if (loading || !profile) return <LoadingShell />
  if (profile.role !== role) return <Navigate to={`/${profile.role}`} replace />
  return <Outlet />
}

/** Sends already-authenticated users to their dashboard (for /login etc.). */
export function GuestOnly() {
  const { profile, loading, firebaseUser } = useAuth()
  if (loading) return <LoadingShell />
  if (firebaseUser && profile) return <Navigate to={`/${profile.role}`} replace />
  return <Outlet />
}
