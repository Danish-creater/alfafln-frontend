import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CONSOLE_ROLES, type Role } from './api/types'
import { homeFor, useAuth } from './auth/AuthContext'
import Console from './layouts/Console'
import ForgotPassword from './pages/auth/ForgotPassword'
import Login from './pages/auth/Login'
import { StudentHome, TeacherHome } from './pages/app/AppHomes'
import Account from './pages/console/Account'
import MasterPage from './pages/console/MasterPage'
import Reports from './pages/console/Reports'
import Users from './pages/console/Users'

function Guard({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, ready } = useAuth()
  const loc = useLocation()
  if (!ready) return <div className="empty">…</div>
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <>{children}</>
}

function Home() {
  const { user, ready } = useAuth()
  if (!ready) return <div className="empty">…</div>
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  if (!ready) return <div className="empty">…</div>
  return user ? <Navigate to={homeFor(user.role)} replace /> : <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />

      <Route path="/console" element={<Guard roles={CONSOLE_ROLES}><Console /></Guard>}>
        <Route index element={<Navigate to="reports" replace />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="masters/:res" element={<MasterPage />} />
        <Route path="account" element={<Account />} />
      </Route>

      <Route path="/teach" element={<Guard roles={['teacher']}><TeacherHome /></Guard>} />
      <Route path="/teach/account" element={<Guard roles={['teacher']}><div className="apphome"><Account /></div></Guard>} />
      <Route path="/learn" element={<Guard roles={['student']}><StudentHome /></Guard>} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
