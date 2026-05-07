import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { BookOpen, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { user, role, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/dashboard'

  // Navegar automáticamente cuando el login es exitoso y el perfil cargó
  useEffect(() => {
    if (user && role && !loading) {
      navigate(from, { replace: true })
    }
  }, [user, role, loading, navigate, from])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Bienvenido de vuelta')
    } catch (err) {
      toast.error(err.message || 'Error al iniciar sesión')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-6 shadow-lg" style={{ background: `linear-gradient(135deg, var(--accent), var(--accent-dark))` }}>
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold gradient-text">Quarii</h1>
          <p className="text-[var(--text-secondary)] mt-2 text-base">Tu plataforma educativa personal</p>
        </div>

        {/* Login Form */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-8 tracking-tight">Iniciar sesión</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Correo electrónico"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
            />
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--text-primary)]">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 rounded-xl text-sm transition-all"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" variant="primary" className="w-full py-3.5 text-base" disabled={loading}>
              {loading ? (
                <div className="spinner w-5 h-5 border-white/30 border-t-white" />
              ) : 'Iniciar sesión'}
            </Button>
          </form>

          <p className="text-center text-sm text-[var(--text-secondary)] mt-8">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
              Regístrate aquí
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[var(--text-muted)] mt-8">
          © 2026 Quarii — Plataforma Educativa
        </p>
      </div>
    </div>
  )
}
