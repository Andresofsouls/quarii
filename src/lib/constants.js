export const ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  COORDINATOR: 'coordinator',
  ADMINISTRATOR: 'administrator',
  SUPERADMIN: 'superadmin'
}

export const ROLE_NAVIGATION = {
  student: [
    { label: 'Inicio', path: '/dashboard', icon: 'layout-dashboard', section: 'principal' },
    { label: 'Mis Clases', path: '/cursos', icon: 'book-open', section: 'principal' },
    { label: 'Calendario', path: '/agenda', icon: 'calendar', section: 'principal' },
    { label: 'Mensajes', path: '/muro', icon: 'grid-3x3', section: 'principal' },
    { label: 'Mis Notas', path: '/estadisticas', icon: 'bar-chart-3', section: 'principal' },
    { label: 'Configuración', path: '/perfil', icon: 'settings', section: 'cuenta' }
  ],
  teacher: [
    { label: 'Dashboard', path: '/dashboard', icon: 'layout-dashboard' },
    { label: 'Mis Cursos', path: '/mis-cursos', icon: 'book-open' },
    { label: 'Perfil', path: '/perfil', icon: 'user' }
  ],
  coordinator: [
    { label: 'Dashboard', path: '/dashboard', icon: 'layout-dashboard' },
    { label: 'Períodos', path: '/coordinador/periodos', icon: 'calendar-days' },
    { label: 'Grupos', path: '/coordinador/grupos', icon: 'users' },
    { label: 'Asignaturas', path: '/coordinador/asignaturas', icon: 'book-open' },
    { label: 'Inscripciones', path: '/coordinador/inscripciones', icon: 'user-plus' },
    { label: 'Estudiantes', path: '/coordinador/estudiantes', icon: 'graduation-cap' },
    { label: 'Comunicados', path: '/coordinador/comunicados', icon: 'megaphone' }
  ],
  administrator: [
    { label: 'Dashboard', path: '/dashboard', icon: 'layout-dashboard' },
    { label: 'Usuarios', path: '/administrador/usuarios', icon: 'users' },
    { label: 'Asignaturas', path: '/administrador/asignaturas', icon: 'book-open' },
    { label: 'Logs', path: '/administrador/logs', icon: 'file-text' },
    { label: 'Sistema', path: '/administrador/sistema', icon: 'settings' }
  ],
  superadmin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'layout-dashboard' },
    { label: 'Usuarios', path: '/administrador/usuarios', icon: 'users' },
    { label: 'Asignaturas', path: '/administrador/asignaturas', icon: 'book-open' },
    { label: 'Logs', path: '/administrador/logs', icon: 'file-text' },
    { label: 'Sistema', path: '/administrador/sistema', icon: 'settings' },
    { label: 'Períodos', path: '/coordinador/periodos', icon: 'calendar-days' },
    { label: 'Grupos', path: '/coordinador/grupos', icon: 'users' },
    { label: 'Inscripciones', path: '/coordinador/inscripciones', icon: 'user-plus' },
    { label: 'Estudiantes', path: '/coordinador/estudiantes', icon: 'graduation-cap' },
    { label: 'Comunicados', path: '/coordinador/comunicados', icon: 'megaphone' }
  ]
}

export const RECOMMENDATION_TYPES = [
  { value: 'book', label: 'Libro', emoji: '📚' },
  { value: 'music', label: 'Música', emoji: '🎵' },
  { value: 'game', label: 'Juego', emoji: '🎮' },
  { value: 'other', label: 'Otro', emoji: '✨' }
]

export const EVENT_TYPES = [
  { value: 'personal', label: 'Personal', color: '#8b5cf6' },
  { value: 'assignment', label: 'Tarea', color: '#6366f1' },
  { value: 'exam', label: 'Examen', color: '#ef4444' },
  { value: 'class', label: 'Clase', color: '#10b981' },
  { value: 'institutional', label: 'Institucional', color: '#f59e0b' }
]

export const ACCENT_COLORS = [
  '#7F77DD', '#6366f1', '#8b5cf6', '#a78bfa',
  '#3b82f6', '#06b6d4', '#10b981', '#f59e0b',
  '#ef4444', '#ec4899', '#6b7280', '#1e1b4b'
]

export const STORAGE_BUCKETS = {
  AVATARS: 'avatars',
  MATERIALS: 'materials',
  WALL_IMAGES: 'wall-images',
  SUBMISSIONS: 'submissions'
}
