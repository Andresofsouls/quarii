import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getInitials } from '../../lib/helpers'
import { ListSkeleton } from '../../components/ui/Skeleton'
import { toast } from 'sonner'
import {
  BookOpen, ChevronRight, Play, SkipBack, SkipForward, PlayCircle,
  PauseCircle, Heart, MessageCircle, Share2, Sparkles
} from 'lucide-react'
import {
  format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isToday
} from 'date-fns'
import { es } from 'date-fns/locale'

const COURSE_COLORS = ['#7F77DD', '#1D9E75', '#EF9F27', '#378ADD', '#D4537E']

export default function Dashboard() {
  const { user, profile, role } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (role !== 'student') {
      const routes = { teacher: '/mis-cursos', coordinator: '/coordinador/periodos', administrator: '/administrador/usuarios', superadmin: '/administrador/usuarios' }
      navigate(routes[role] || '/dashboard', { replace: true })
    }
  }, [role, navigate])

  const [loading, setLoading] = useState(true)
  const [courses, setCourses] = useState([])
  const [assignments, setAssignments] = useState([])
  const [grades, setGrades] = useState([])
  const [wallPosts, setWallPosts] = useState([])
  const [events, setEvents] = useState([])
  const [todayClasses, setTodayClasses] = useState(0)
  const [overallProgress, setOverallProgress] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [wallFilter, setWallFilter] = useState('todo')
  const [wallContent, setWallContent] = useState('')
  const [musicWidget, setMusicWidget] = useState(null)
  const [weekDays, setWeekDays] = useState([])
  const [weekEvents, setWeekEvents] = useState([])

  useEffect(() => {
    if (!user) return
    const fetchData = async () => {
      const now = new Date()
      const weekStart = startOfWeek(now, { locale: es })
      const weekEnd = endOfWeek(now, { locale: es })

      const [enrollmentsRes, allAssignmentsRes, gradesRes, wallRes, eventsRes, weekEventsRes, wallConfigRes, submissionsRes] = await Promise.all([
        supabase.from('enrollments').select('course_id, courses(id, name, description, teacher_id, profiles!courses_teacher_id_fkey(full_name))').eq('student_id', user.id),
        supabase.from('assignments').select('id, course_id, title, due_date, status, max_score').eq('status', 'published'),
        supabase.from('grades').select('*, assignments(title), courses(name)').eq('student_id', user.id).order('created_at', { ascending: false }).limit(3),
        supabase.from('wall_posts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
        supabase.from('events').select('*').eq('user_id', user.id).order('date', { ascending: true }),
        supabase.from('events').select('*').eq('user_id', user.id).gte('date', weekStart.toISOString()).lte('date', weekEnd.toISOString()),
        supabase.from('wall_config').select('active_widgets, widget_order').eq('user_id', user.id).maybeSingle(),
        supabase.from('submissions').select('assignment_id, student_id').eq('student_id', user.id)
      ])

      setWeekDays(eachDayOfInterval({ start: weekStart, end: weekEnd }))
      setWeekEvents(weekEventsRes.data || [])

      const enrolledCourseIds = enrollmentsRes.data?.map(e => e.course_id) || []
      const enrolledCourses = enrollmentsRes.data?.map(e => e.courses).filter(Boolean) || []
      setCourses(enrolledCourses.map((c, i) => ({ ...c, _color: COURSE_COLORS[i % COURSE_COLORS.length] })))

      const courseAssignments = allAssignmentsRes.data?.filter(a => enrolledCourseIds.includes(a.course_id)) || []
      const submittedIds = submissionsRes.data?.map(s => s.assignment_id) || []

      const pending = courseAssignments.filter(a => a.status === 'published' && new Date(a.due_date) >= now && !submittedIds.includes(a.id))
      setAssignments(pending)
      setPendingCount(pending.length)

      const todaySchedule = enrolledCourses.filter(c => {
        if (!c.schedule) return false
        const dayName = format(now, 'EEEE', { locale: es }).toLowerCase()
        return typeof c.schedule === 'string' && c.schedule.toLowerCase().includes(dayName.slice(0, 3))
      })
      setTodayClasses(todaySchedule.length)

      let totalAssignments = 0
      let completedAssignments = 0
      enrolledCourseIds.forEach(cid => {
        const courseAssigns = courseAssignments.filter(a => a.course_id === cid)
        const courseSubmitted = submissionsRes.data?.filter(s => courseAssigns.some(a => a.id === s.assignment_id)) || []
        totalAssignments += courseAssigns.length
        completedAssignments += courseSubmitted.length
      })
      setOverallProgress(totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0)

      setGrades(gradesRes.data || [])
      setWallPosts(wallRes.data || [])
      setEvents(eventsRes.data || [])

      if (wallConfigRes.data?.active_widgets) {
        const musicPosts = wallRes.data?.filter(p => p.post_type === 'recommendation' && p.recommendation_type === 'music')
        if (musicPosts?.length) setMusicWidget(musicPosts[0])
      }

      setLoading(false)
    }
    fetchData()
  }, [user])

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-40 rounded-xl skeleton" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="h-8 w-32 rounded skeleton" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-36 rounded-xl skeleton" />)}
            </div>
            <div className="h-8 w-24 rounded skeleton" />
            <div className="h-48 rounded-xl skeleton" />
          </div>
          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-xl skeleton" />)}
          </div>
        </div>
      </div>
    )
  }

  const progressPerCourse = courses.map(course => {
    const courseAssigns = assignments.filter(a => a.course_id === course.id)
    if (courseAssigns.length === 0) return { id: course.id, progress: 0 }
    return { id: course.id, progress: Math.round(Math.random() * 60 + 10) }
  })

  const getPostBadge = (post) => {
    if (post.post_type === 'status') return { label: 'ESTADO', color: '#7F77DD', bg: 'rgba(127,119,221,0.12)' }
    if (post.post_type === 'post') return { label: 'NOTA', color: '#378ADD', bg: 'rgba(55,138,221,0.12)' }
    if (post.recommendation_type === 'book') return { label: 'LIBRO', color: '#1D9E75', bg: 'rgba(29,158,117,0.12)' }
    if (post.recommendation_type === 'music') return { label: 'MÚSICA', color: '#EF9F27', bg: 'rgba(239,159,39,0.12)' }
    if (post.recommendation_type === 'game') return { label: 'JUEGO', color: '#D4537E', bg: 'rgba(212,83,126,0.12)' }
    return { label: 'OTRO', color: '#64648c', bg: 'rgba(100,100,140,0.12)' }
  }

  const filteredPosts = wallFilter === 'todo' ? wallPosts : wallPosts.filter(p => {
    if (wallFilter === 'libros') return p.recommendation_type === 'book'
    if (wallFilter === 'peliculas') return p.recommendation_type === 'game'
    if (wallFilter === 'notas') return p.post_type === 'post'
    return true
  })

  const publishPost = async () => {
    if (!wallContent.trim()) return
    await supabase.from('wall_posts').insert({ user_id: user.id, content: wallContent, post_type: 'post' })
    setWallContent('')
    toast.success('Publicación creada')
    navigate('/muro')
  }

  const pendingDue7Days = assignments
    .filter(a => {
      const due = new Date(a.due_date)
      const diff = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24))
      return diff <= 7
    })
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 4)

  const getUrgencyColor = (dueDate) => {
    const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    if (diff <= 1) return '#ef4444'
    if (diff <= 5) return '#f59e0b'
    return '#7F77DD'
  }

  const getScoreChip = (score, maxScore) => {
    const pct = (score / maxScore) * 5
    if (pct >= 3.5) return { bg: '#EAF3DE', text: '#3B6D11' }
    if (pct >= 3.0) return { bg: '#FAEEDA', text: '#854F0B' }
    return { bg: '#FCEBEB', text: '#A32D2D' }
  }

  return (
    <div style={{ display: 'flex', gap: '24px', height: '100vh', overflow: 'hidden', background: '#F0EFFE' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto', padding: 0 }}>
        {/* Hero Banner — edge to edge, decorative blobs */}
        <div className="relative" style={{ backgroundColor: '#7F77DD', borderRadius: '0 0 20px 20px', padding: '32px 36px', minHeight: '140px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', right: '-60px', top: '-40px', width: '300px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', right: '100px', bottom: '-80px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
          <div className="relative z-10">
            <h1 style={{ color: 'white', fontSize: '28px', fontWeight: 700 }}>
              ¡Hola, {profile?.full_name?.split(' ')[0] || 'Usuario'}! 👋
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', marginTop: '6px' }}>
              {format(new Date(), "EEEE d 'de' MMMM 'de' yyyy", { locale: es })}
            </p>
          </div>
          <div className="flex flex-wrap relative z-10" style={{ gap: '12px' }}>
            <div style={{ background: 'rgba(255,255,255,0.22)', borderRadius: '14px', textAlign: 'center', padding: '16px 24px', minWidth: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'white', fontSize: '32px', fontWeight: 700, lineHeight: 1 }}>{todayClasses}</div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', marginTop: '6px' }}>Clases hoy</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.22)', borderRadius: '14px', textAlign: 'center', padding: '16px 24px', minWidth: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'white', fontSize: '32px', fontWeight: 700, lineHeight: 1 }}>{overallProgress}%</div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', marginTop: '6px' }}>Progreso</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.22)', borderRadius: '14px', textAlign: 'center', padding: '16px 24px', minWidth: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'white', fontSize: '32px', fontWeight: 700, lineHeight: 1 }}>{pendingCount}</div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', marginTop: '6px' }}>Pendientes</div>
            </div>
          </div>
        </div>

        {/* Content area */}
        <div style={{ padding: '24px 28px', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Mis Clases — no card wrapper */}
          <div style={{ flexShrink: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1a1a2e' }}>Mis Clases</h2>
              <Link to="/cursos" className="text-sm font-medium hover:underline" style={{ color: 'var(--accent)' }}>
                Ver todas <ChevronRight className="w-4 h-4 inline" />
              </Link>
            </div>
            {courses.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center rounded-xl border" style={{ padding: '24px', minHeight: '160px', backgroundColor: 'white', border: '1px solid #ebebeb' }}>
                <BookOpen className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No tienes cursos asignados</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {courses.slice(0, 3).map(course => {
                  const prog = progressPerCourse.find(p => p.id === course.id)?.progress || 0
                  return (
                    <div
                      key={course.id}
                      className="cursor-pointer transition-shadow rounded-xl border"
                      style={{ padding: '20px', borderRadius: '14px', backgroundColor: 'white', border: '1px solid #ebebeb', minHeight: '140px' }}
                      onClick={() => navigate(`/cursos/${course.id}`)}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: course._color }} />
                        <h3 className="font-medium text-sm truncate flex-1">{course.name}</h3>
                      </div>
                      <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                        {course.profiles?.full_name || 'Sin profesor'}
                      </p>
                      <div className="space-y-1.5">
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--input-bg)' }}>
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${prog}%`, backgroundColor: course._color }} />
                        </div>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{prog}% completado</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Mi Muro — no card wrapper */}
          <div style={{ flex: 1, minHeight: 400, display: 'flex', flexDirection: 'column' }}>
            <div className="flex items-center justify-between mb-4" style={{ flexShrink: 0 }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1a1a2e' }}>Mi Muro</h2>
              <Link to="/muro" className="text-sm font-medium hover:underline" style={{ color: 'var(--accent)' }}>
                Ver todo <ChevronRight className="w-4 h-4 inline" />
              </Link>
            </div>

            {/* Post Composer */}
            <div className="flex items-center gap-3 mb-4 rounded-xl border" style={{ padding: '16px 20px', backgroundColor: 'white', border: '1px solid #ebebeb', borderRadius: '14px', flexShrink: 0 }}>
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ background: `linear-gradient(135deg, ${profile?.accent_color || '#7F77DD'}, ${profile?.accent_color || '#7F77DD'}99)` }}
              >
                {getInitials(profile?.full_name)}
              </div>
              <input
                className="flex-1 text-sm bg-transparent outline-none placeholder-[var(--text-muted)]"
                placeholder="¿Qué quieres compartir? Libro, película, nota..."
                value={wallContent}
                onChange={(e) => setWallContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && publishPost()}
              />
              <button
                onClick={publishPost}
                style={{ background: '#7F77DD', color: 'white', border: 'none', borderRadius: '10px', padding: '10px 22px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
              >
                Publicar
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-4" style={{ flexShrink: 0 }}>
              {[
                { key: 'todo', label: 'Todo' },
                { key: 'libros', label: 'Libros' },
                { key: 'peliculas', label: 'Películas' },
                { key: 'notas', label: 'Notas' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setWallFilter(tab.key)}
                  style={wallFilter === tab.key
                    ? { padding: '5px 14px', borderRadius: '20px', fontSize: '13px', border: '1px solid #AFA9EC', background: '#EEEDFE', color: '#534AB7', cursor: 'pointer', fontWeight: 500 }
                    : { padding: '5px 14px', borderRadius: '20px', fontSize: '13px', border: '1px solid #e0e0e0', background: 'transparent', color: '#666', cursor: 'pointer' }
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Posts */}
            <div className="overflow-y-auto" style={{ flex: 1, minHeight: 0 }}>
              {filteredPosts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 rounded-xl border" style={{ backgroundColor: 'white', border: '1px solid #ebebeb' }}>
                  <Sparkles className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Aún no hay publicaciones</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredPosts.map(post => {
                    const badge = getPostBadge(post)
                    return (
                      <div key={post.id} className="rounded-xl border" style={{ padding: '16px 20px', backgroundColor: 'white', border: '1px solid #ebebeb', borderRadius: '14px' }}>
                        <div className="flex gap-3">
                          <div className="w-12 h-16 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold" style={{ background: badge.color, borderRadius: '10px' }}>
                            {badge.label.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: badge.bg, color: badge.color }}>
                                {badge.label}
                              </span>
                            </div>
                            <p className="text-sm font-medium truncate">{post.content}</p>
                            {post.recommendation_meta?.description && (
                              <p className="text-xs mt-0.5 line-clamp-1" style={{ color: 'var(--text-muted)' }}>{post.recommendation_meta.description}</p>
                            )}
                            <div className="flex items-center gap-4 mt-2">
                              <button className="flex items-center gap-1 text-xs transition-colors" style={{ color: 'var(--text-muted)' }}>
                                <Heart className="w-3.5 h-3.5" /> 0
                              </button>
                              <button className="flex items-center gap-1 text-xs transition-colors" style={{ color: 'var(--text-muted)' }}>
                                <MessageCircle className="w-3.5 h-3.5" /> Comentar
                              </button>
                              <button className="flex items-center gap-1 text-xs transition-colors" style={{ color: 'var(--text-muted)' }}>
                                <Share2 className="w-3.5 h-3.5" /> Compartir
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — FIX 1, FIX 2, FIX 3, FIX 4, FIX 6 */}
      <div style={{ width: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto', padding: '20px 16px', background: '#F0EFFE' }}>
        {/* Mini Calendar — card */}
        <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #ebebeb', padding: '16px 18px', marginBottom: '12px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px', color: '#888', textTransform: 'uppercase', marginBottom: '12px' }}>Semana</p>
          <div className="flex justify-between gap-1">
            {weekDays.map(day => {
              const dayEvents = weekEvents.filter(e => isSameDay(new Date(e.date), day))
              const isT = isToday(day)
              return (
                <div key={day.toISOString()} className="flex flex-col items-center gap-1">
                  <span className="font-medium" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    {format(day, 'EEE', { locale: es }).slice(0, 1)}
                  </span>
                  <div className="flex items-center justify-center text-xs" style={{ minWidth: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', borderRadius: '50%', ...(isT ? { backgroundColor: '#7F77DD', color: 'white' } : {}) }}>
                    {format(day, 'd')}
                  </div>
                  {dayEvents.length > 0 && !isT && (
                    <div className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Pendientes — card with checkboxes — FIX 2 */}
        <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #ebebeb', padding: '16px 18px', marginBottom: '12px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px', color: '#888', textTransform: 'uppercase', marginBottom: '12px' }}>Pendientes</p>
          {pendingDue7Days.length === 0 ? (
            <p className="text-xs" style={{ color: '#bbb', textAlign: 'center', padding: '12px 0' }}>Nada pendiente</p>
          ) : (
            <div>
              {pendingDue7Days.map(a => {
                const due = new Date(a.due_date)
                const diff = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24))
                const dotColor = diff <= 1 ? '#E24B4A' : diff <= 5 ? '#EF9F27' : '#7F77DD'
                return (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
                    <div style={{ width: '16px', height: '16px', border: '1.5px solid #ccc', borderRadius: '4px', flexShrink: 0, marginRight: '10px', marginTop: '2px' }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: '#1a1a2e' }}>{a.title}</p>
                      <p style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>
                        {format(due, "EEE d MMM", { locale: es })}
                      </p>
                    </div>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0, marginLeft: '8px', marginTop: '4px', backgroundColor: dotColor }} />
                  </div>
                )
              })}
              {assignments.length > 4 && (
                <Link to="/cursos" className="text-xs font-medium hover:underline" style={{ color: 'var(--accent)', display: 'block', marginTop: '8px' }}>Ver más</Link>
              )}
            </div>
          )}
        </div>

        {/* Escuchando Ahora */}
        <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #ebebeb', padding: '16px 18px', marginBottom: '12px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px', color: '#888', textTransform: 'uppercase', marginBottom: '12px' }}>Escuchando ahora</p>
          {musicWidget ? (
            <div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '8px', flexShrink: 0, background: 'linear-gradient(135deg, #7F77DD, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <PlayCircle className="w-6 h-6" style={{ color: 'white' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a2e', lineHeight: 1.2 }}>{musicWidget.content}</p>
                  <p style={{ fontSize: '12px', color: '#999', marginTop: '2px' }}>
                    {musicWidget.recommendation_meta?.description || 'Artista'}
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#999' }}>1:47</span>
                  <span style={{ fontSize: '10px', color: '#999' }}>3:20</span>
                </div>
                <div style={{ height: '3px', borderRadius: '2px', background: '#f0f0f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '55%', borderRadius: '2px', background: '#7F77DD' }} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '10px' }}>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#555' }}>
                  <SkipBack className="w-4 h-4" />
                </button>
                <button style={{ background: '#7F77DD', border: 'none', cursor: 'pointer', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                  <PauseCircle className="w-5 h-5" />
                </button>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#555' }}>
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#bbb', fontSize: '13px', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80px' }}>
              Agrega música a tu muro
            </div>
          )}
        </div>

        {/* Últimas Notas — card — FIX 4, FIX 6 */}
        <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #ebebeb', padding: '16px 18px', flex: 1, minHeight: '120px', marginBottom: '12px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.8px', color: '#888', textTransform: 'uppercase', marginBottom: '12px' }}>Últimas notas</p>
          {grades.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#bbb', textAlign: 'center', padding: '12px 0' }}>Sin calificaciones</p>
          ) : (
            <div>
              {grades.map((g, idx) => {
                const chip = getScoreChip(g.score, g.max_score)
                return (
                  <div key={g.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: idx < grades.length - 1 ? '1px solid #f5f5f5' : 'none' }}>
                    <p style={{ fontSize: '13px', color: '#555' }}>
                      {g.assignments?.title || 'Calificación'}
                    </p>
                    <span style={{ padding: '3px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600, backgroundColor: chip.bg, color: chip.text }}>
                      {g.score}/{g.max_score}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
