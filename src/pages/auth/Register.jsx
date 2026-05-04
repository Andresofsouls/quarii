import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { BookOpen, Eye, EyeOff } from 'lucide-react'

export default function Register() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('student')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }
    if (password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }
    setLoading(true)
    try {
      await register(email, password, fullName, role)
      toast.success('Cuenta creada exitosamente')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message || 'Error al registrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ backgroundColor: 'var(--accent)' }}>
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--accent)' }}>Quarii</h1>
          <p className="text-text-muted mt-1">Crea tu cuenta para comenzar</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-6">Registro</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nombre completo"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Tu nombre"
              required
            />
            <Input
              label="Correo electrónico"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
            />
            <div className="relative">
              <Input
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-text-muted hover:text-text"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Input
              label="Confirmar contraseña"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite tu contraseña"
              required
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text">Tipo de cuenta</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'student', label: 'Estudiante', emoji: '🎓' },
                  { value: 'teacher', label: 'Profesor', emoji: '📚' }
                ].map(r => (
                  <button
                    key={r.value}
                    type="button"
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${role === r.value ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-border hover:border-gray-300'}`}
                    onClick={() => setRole(r.value)}
                  >
                    <span className="text-lg">{r.emoji}</span>
                    <p className="mt-1">{r.label}</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-text-muted">Coordinadores y administradores son creados por un administrador</p>
            </div>
            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
