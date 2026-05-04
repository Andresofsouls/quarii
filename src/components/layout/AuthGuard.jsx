import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'

const ROLE_ALLOWED_PATHS = {
  student: [/^\/dashboard$/, /^\/cursos/, /^\/estadisticas$/, /^\/agenda$/, /^\/muro$/, /^\/perfil$/],
  teacher: [/^\/dashboard$/, /^\/mis-cursos/, /^\/perfil$/],
  coordinator: [/^\/dashboard$/, /^\/coordinador\//, /^\/perfil$/],
  administrator: [/^\/dashboard$/, /^\/administrador\//, /^\/perfil$/],
  superadmin: [/^\/dashboard$/, /^\/coordinador\//, /^\/administrador\//, /^\/perfil$/]
}

export default function AuthGuard() {
  const { user, role, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 rounded-full border-t-transparent mx-auto mb-4" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
          <p className="text-text-muted">Cargando Quarii...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  const allowedPatterns = ROLE_ALLOWED_PATHS[role] || []
  const isAllowed = allowedPatterns.some(pattern => pattern.test(location.pathname))

  if (!isAllowed) {
    if (!role || !ROLE_ALLOWED_PATHS[role]) {
      return <Navigate to="/login" replace />
    }
    return <Navigate to="/no-autorizado" replace />
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#F0EFFE' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
