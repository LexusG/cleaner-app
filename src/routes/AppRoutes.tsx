import { Routes, Route, Navigate } from 'react-router-dom'
import { PublicLayout } from '../components/layout/PublicLayout'
import { AppLayout } from '../components/layout/AppLayout'
import { GuestOnly, ProtectedRoute, RoleRoute } from './guards'
import { HomePage, HowItWorksPage, PricingPage, FindCleanersPage } from '../features/public/PublicPages'
import { LoginPage, RegisterPage, ForgotPasswordPage } from '../features/auth/AuthPages'
import { FindJobsPage } from '../features/jobs/FindJobsPage'
import { JobDetailPage } from '../features/jobs/JobDetailPage'
import { JobFormPage } from '../features/jobs/JobFormPage'
import { MyJobsPage, EmployerJobDetailPage } from '../features/jobs/EmployerJobsPage'
import { SchedulePage, EarningsPage } from '../features/jobs/CleanerJobsPages'
import { CleanerApplicationsPage, EmployerApplicationsPage, SavedJobsPage } from '../features/applications/ApplicationPages'
import { CleanerDashboard } from '../features/dashboard/CleanerDashboard'
import { EmployerDashboard } from '../features/dashboard/EmployerDashboard'
import { ProfilePage, SettingsPage } from '../features/profiles/ProfilePages'
import { PaymentsPreviewPage } from '../features/simulatedPayments/PaymentsPreviewPage'
import {
  AdminDashboard, AdminUsersPage, AdminJobsPage, AdminApplicationsPage,
  AdminTransactionsPage, AdminSettingsPage,
} from '../features/admin/AdminPages'
import { ChompyState } from '../components/Chompy'
import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <ChompyState
        mood="oops"
        title="Page not found"
        message="Chompy chomped this page… or it never existed. Let's get you back on track."
        action={<Link to="/" className="rounded-xl bg-aqua-600 px-5 py-2.5 font-bold text-white hover:bg-aqua-500">Go home</Link>}
      />
    </div>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs" element={<div className="mx-auto max-w-5xl px-4 py-8"><FindJobsPage /></div>} />
        <Route path="/jobs/:jobId" element={<div className="mx-auto max-w-3xl px-4 py-8"><JobDetailPage /></div>} />
        <Route path="/cleaners" element={<FindCleanersPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Route>

      {/* Authenticated */}
      <Route element={<ProtectedRoute />}>
        {/* Cleaner */}
        <Route element={<RoleRoute role="cleaner" />}>
          <Route element={<AppLayout />}>
            <Route path="/cleaner" element={<CleanerDashboard />} />
            <Route path="/cleaner/find-jobs" element={<FindJobsPage />} />
            <Route path="/cleaner/jobs/:jobId" element={<JobDetailPage />} />
            <Route path="/cleaner/applications" element={<CleanerApplicationsPage />} />
            <Route path="/cleaner/saved" element={<SavedJobsPage />} />
            <Route path="/cleaner/schedule" element={<SchedulePage />} />
            <Route path="/cleaner/earnings" element={<EarningsPage />} />
            <Route path="/cleaner/profile" element={<ProfilePage />} />
            <Route path="/cleaner/settings" element={<SettingsPage />} />
          </Route>
        </Route>
        {/* Employer */}
        <Route element={<RoleRoute role="employer" />}>
          <Route element={<AppLayout />}>
            <Route path="/employer" element={<EmployerDashboard />} />
            <Route path="/employer/post-job" element={<JobFormPage />} />
            <Route path="/employer/jobs" element={<MyJobsPage />} />
            <Route path="/employer/jobs/:jobId" element={<EmployerJobDetailPage />} />
            <Route path="/employer/jobs/:jobId/edit" element={<JobFormPage />} />
            <Route path="/employer/applications" element={<EmployerApplicationsPage />} />
            <Route path="/employer/payments" element={<PaymentsPreviewPage />} />
            <Route path="/employer/profile" element={<ProfilePage />} />
            <Route path="/employer/settings" element={<SettingsPage />} />
          </Route>
        </Route>
        {/* Admin */}
        <Route element={<RoleRoute role="admin" />}>
          <Route element={<AppLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/jobs" element={<AdminJobsPage />} />
            <Route path="/admin/applications" element={<AdminApplicationsPage />} />
            <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/profile" element={<Navigate to="/admin/settings" replace />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
