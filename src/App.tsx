import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CONSOLE_ROLES, type Role } from './api/types'
import { homeFor, useAuth } from './auth/AuthContext'
import Console from './layouts/Console'
import EngineFrame from './engine/EngineFrame'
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
      {/* sign-in, teacher and student screens are the ALfA prototype itself (docs/08-teaching-engine.md) */}
      <Route path="/login" element={<PublicOnly><EngineFrame mode="auth" /></PublicOnly>} />
      <Route path="/forgot-password" element={<Navigate to="/login" replace />} />

      <Route path="/console" element={<Guard roles={CONSOLE_ROLES}><Console /></Guard>}>
        <Route index element={<Navigate to="reports" replace />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="masters/:res" element={<MasterPage />} />
        <Route path="content/:res" element={<Guard roles={['superadmin']}><MasterPage content /></Guard>} />
        <Route path="account" element={<Account />} />
      </Route>

      <Route path="/teach" element={<Guard roles={['teacher']}><EngineFrame mode="teacher" /></Guard>} />
      <Route path="/learn" element={<Guard roles={['student']}><EngineFrame mode="student" /></Guard>} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
