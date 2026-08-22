import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="screen-state">Restoring your workspace<span className="loading-dots">...</span></div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

export function RoleRoute({ role, children }) {
  const { user } = useAuth()

  if (user?.role !== role) {
    return <Navigate to={user?.role === 'HR' ? '/hr' : '/employee'} replace />
  }

  return children
}
