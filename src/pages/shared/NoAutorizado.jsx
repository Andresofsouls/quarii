import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowLeft } from 'lucide-react'

export default function NoAutorizado() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-6" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Acceso no autorizado</h1>
        <p className="text-[var(--text-secondary)] mb-8">No tienes permiso para acceder a esta sección. Contacta a un administrador si crees que esto es un error.</p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-medium transition-all hover:opacity-90 hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))' }}>
          <ArrowLeft className="w-4 h-4" />
          Volver al Dashboard
        </Link>
      </div>
    </div>
  )
}
