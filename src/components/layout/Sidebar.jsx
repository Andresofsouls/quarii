import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useNotifications } from '../../hooks/useNotifications'
import { ROLE_NAVIGATION } from '../../lib/constants'
import { getInitials } from '../../lib/helpers'
import {
  LayoutDashboard, BookOpen, BarChart3, Calendar, Grid3x3, User,
  Users, BookOpenCheck, UserPlus, GraduationCap, Megaphone,
  CalendarDays, FileText, Settings, LogOut, Sun, Moon,
  ChevronLeft, ChevronRight, Menu, X
} from 'lucide-react'
import { useState, useEffect } from 'react'

const ICON_MAP = {
  'layout-dashboard': LayoutDashboard,
  'book-open': BookOpen,
  'bar-chart-3': BarChart3,
  'calendar': Calendar,
  'grid-3x3': Grid3x3,
  'user': User,
  'users': Users,
  'book-open-check': BookOpenCheck,
  'user-plus': UserPlus,
  'graduation-cap': GraduationCap,
  'megaphone': Megaphone,
  'calendar-days': CalendarDays,
  'file-text': FileText,
  'settings': Settings
}

const ROLE_LABELS = {
  student: 'Estudiante',
  teacher: 'Profesor',
  coordinator: 'Coordinador',
  administrator: 'Administrador',
  superadmin: 'Superadmin'
}

export default function Sidebar() {
  const { profile, role, logout } = useAuth()
  const { darkMode, toggleDarkMode } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pathname, setPathname] = useState(window.location.pathname)

  useEffect(() => {
    const handleRouteChange = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', handleRouteChange)
    return () => window.removeEventListener('popstate', handleRouteChange)
  }, [])

  useEffect(() => {
    const observer = new MutationObserver(() => setPathname(window.location.pathname))
    observer.observe(document.body, { subtree: true, childList: true })
    return () => observer.disconnect()
  }, [])

  const navItems = ROLE_NAVIGATION[role] || []

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (err) {
      console.error(err)
    }
  }

  const renderNavItem = (item) => {
    const Icon = ICON_MAP[item.icon]
    const isActive = pathname === item.path || pathname.startsWith(item.path + '/')
    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-3 text-sm font-medium transition-all duration-200"
        style={isActive
          ? { background: '#7F77DD', color: 'white', borderRadius: '10px', fontWeight: 500, padding: '10px 14px' }
          : { background: 'transparent', color: '#555', padding: '10px 14px' }
        }
      >
        {Icon && <Icon className="w-5 h-5 shrink-0" />}
        {!collapsed && (
          <>
            <span className="flex-1 truncate">{item.label}</span>
            {item.path === '/muro' && unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </>
        )}
      </Link>
    )
  }

  const SidebarContent = () => {
    const principalItems = navItems.filter(item => item.section === 'principal' || !item.section)
    const cuentaItems = navItems.filter(item => item.section === 'cuenta')

    return (
      <>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-[var(--border-color)]">
          <Link to="/dashboard" className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ background: `linear-gradient(135deg, ${profile?.accent_color || '#7F77DD'}, ${profile?.accent_color || '#7F77DD'}dd)` }}
            >
              Q
            </div>
            {!collapsed && (
              <h1 className="font-medium text-lg gradient-text">Quarii</h1>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg transition-colors hover:bg-[var(--hover-bg)] text-[var(--text-muted)]"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Avatar Card */}
        {!collapsed && (
          <div style={{ background: '#EEEDFE', borderRadius: '16px', padding: '20px 16px', textAlign: 'center', margin: '12px 8px 20px' }}>
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile?.full_name || 'Usuario'}
                style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white', display: 'block', margin: '0 auto 10px' }}
              />
            ) : (
              <div
                className="flex items-center justify-center text-white font-semibold mx-auto"
                style={{ width: '72px', height: '72px', borderRadius: '50%', background: '#7F77DD', fontSize: '26px', fontWeight: 600 }}
              >
                {getInitials(profile?.full_name)}
              </div>
            )}
            <p className="font-semibold" style={{ fontSize: '15px', fontWeight: 600, color: '#1a1a2e' }}>{profile?.full_name || 'Usuario'}</p>
            <p className="mt-1" style={{ fontSize: '12px', color: '#888', marginTop: '4px', lineHeight: 1.4 }}>
              {role === 'student' ? 'Estudiante · Semestre actual' : ROLE_LABELS[role] || role}
            </p>
            {role === 'student' && (
              <button
                onClick={() => navigate('/muro')}
                style={{ width: '100%', marginTop: '14px', background: '#7F77DD', color: 'white', border: 'none', borderRadius: '10px', padding: '10px 16px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}
              >
                Personalizar Muro
              </button>
            )}
          </div>
        )}

        {collapsed && (
          <div className="px-3 py-4">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs mx-auto"
              style={{ background: `linear-gradient(135deg, ${profile?.accent_color || '#7F77DD'}, ${profile?.accent_color || '#7F77DD'}99)` }}
            >
              {getInitials(profile?.full_name)}
            </div>
          </div>
        )}

        {/* Nav Sections */}
        <nav className="flex-1 px-3 overflow-y-auto">
          {/* Principal section */}
          {role === 'student' && !collapsed && (
            <p className="text-[10px] font-semibold uppercase tracking-wider px-3.5 mb-1.5 mt-1" style={{ color: 'var(--text-muted)' }}>Principal</p>
          )}
          <div className="space-y-0.5">
            {principalItems.map(renderNavItem)}
          </div>

          {/* Account section divider */}
          {cuentaItems.length > 0 && !collapsed && (
            <div className="my-4 mx-2" style={{ borderTop: '1px solid var(--border-color)' }} />
          )}
          {cuentaItems.length > 0 && collapsed && (
            <div className="my-4 mx-3" style={{ borderTop: '1px solid var(--border-color)' }} />
          )}

          {role === 'student' && !collapsed && (
            <p className="text-[10px] font-semibold uppercase tracking-wider px-3.5 mb-1.5" style={{ color: 'var(--text-muted)' }}>Cuenta</p>
          )}
          <div className="space-y-0.5">
            {cuentaItems.map(renderNavItem)}
          </div>
        </nav>

        {/* Footer */}
        <div className="px-3 py-3 space-y-1 border-t border-[var(--border-color)]">
          <button
            onClick={toggleDarkMode}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium w-full transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)]"
          >
            {darkMode ? <Sun className="w-5 h-5 shrink-0" /> : <Moon className="w-5 h-5 shrink-0" />}
            {!collapsed && <span>{darkMode ? 'Modo claro' : 'Modo oscuro'}</span>}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium w-full transition-all text-red-500 hover:bg-red-500/10"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl glass"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          sidebar fixed lg:sticky top-0 left-0 h-screen z-40
          flex flex-col
          transition-all duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${collapsed ? 'lg:w-[72px]' : 'lg:w-[210px]'}
          w-[210px]
        `}
      >
        <div className="flex-1 flex flex-col overflow-hidden">
          <SidebarContent />
        </div>
      </aside>
    </>
  )
}
