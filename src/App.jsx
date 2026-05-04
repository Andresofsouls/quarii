import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import AuthGuard from './components/layout/AuthGuard'
import { Toaster } from 'sonner'
import { Component } from 'react'

// Auth
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Student
import Dashboard from './pages/student/Dashboard'
import Cursos from './pages/student/Cursos'
import CursoDetalle from './pages/student/CursoDetalle'
import Estadisticas from './pages/student/Estadisticas'
import Agenda from './pages/student/Agenda'
import Muro from './pages/student/Muro'

// Teacher
import MisCursos from './pages/teacher/MisCursos'
import TeacherCursoDetalle from './pages/teacher/CursoDetalle'

// Coordinator
import Periodos from './pages/coordinator/Periodos'
import Grupos from './pages/coordinator/Grupos'
import AsignaturasCoord from './pages/coordinator/Asignaturas'
import Inscripciones from './pages/coordinator/Inscripciones'
import Estudiantes from './pages/coordinator/Estudiantes'
import Comunicados from './pages/coordinator/Comunicados'

// Administrator
import Usuarios from './pages/administrator/Usuarios'
import AsignaturasAdmin from './pages/administrator/Asignaturas'
import Logs from './pages/administrator/Logs'
import Sistema from './pages/administrator/Sistema'

// Shared
import Perfil from './pages/shared/Perfil'
import NoAutorizado from './pages/shared/NoAutorizado'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="text-center max-w-md">
            <h1 className="text-xl font-bold mb-2">Algo salió mal</h1>
            <p className="text-text-muted mb-4 text-sm">{this.state.error?.message}</p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload() }}
              className="px-4 py-2 rounded-xl text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Reintentar
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AuthProvider>
          <ThemeProvider>
            <Toaster position="top-right" richColors />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Register />} />
              <Route path="/no-autorizado" element={<NoAutorizado />} />

              <Route element={<AuthGuard />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/cursos" element={<Cursos />} />
                <Route path="/cursos/:id" element={<CursoDetalle />} />
                <Route path="/estadisticas" element={<Estadisticas />} />
                <Route path="/agenda" element={<Agenda />} />
                <Route path="/muro" element={<Muro />} />
                <Route path="/mis-cursos" element={<MisCursos />} />
                <Route path="/mis-cursos/:id" element={<TeacherCursoDetalle />} />
                <Route path="/coordinador/periodos" element={<Periodos />} />
                <Route path="/coordinador/grupos" element={<Grupos />} />
                <Route path="/coordinador/asignaturas" element={<AsignaturasCoord />} />
                <Route path="/coordinador/inscripciones" element={<Inscripciones />} />
                <Route path="/coordinador/estudiantes" element={<Estudiantes />} />
                <Route path="/coordinador/comunicados" element={<Comunicados />} />
                <Route path="/administrador/usuarios" element={<Usuarios />} />
                <Route path="/administrador/asignaturas" element={<AsignaturasAdmin />} />
                <Route path="/administrador/logs" element={<Logs />} />
                <Route path="/administrador/sistema" element={<Sistema />} />
              </Route>

              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </ThemeProvider>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
