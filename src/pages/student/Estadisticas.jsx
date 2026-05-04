import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useCourses } from '../../hooks/useCourse'
import { useGrades } from '../../hooks/useGrades'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import StatCard from '../../components/charts/StatCard'
import GradeChart from '../../components/charts/GradeChart'
import WeeklyChart from '../../components/charts/WeeklyChart'
import { ListSkeleton } from '../../components/ui/Skeleton'
import { BarChart3, TrendingUp, BookOpen, Award } from 'lucide-react'

export default function Estadisticas() {
  const { user } = useAuth()
  const { courses } = useCourses()
  const [studySessions, setStudySessions] = useState([])
  const [selectedCourse, setSelectedCourse] = useState(null)

  useEffect(() => {
    if (!user) return
    supabase.from('study_sessions').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(100).then(({ data }) => {
      setStudySessions(data || [])
    })
  }, [user])

  const totalHours = studySessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0) / 60
  const totalSessions = studySessions.length

  if (!courses.length) return <ListSkeleton count={3} />

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Estadísticas</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total horas de estudio" value={`${Math.round(totalHours * 10) / 10}h`} icon={BookOpen} />
        <StatCard title="Sesiones totales" value={totalSessions} icon={TrendingUp} />
        <StatCard title="Cursos activos" value={courses.length} icon={BookOpen} />
        <StatCard title="Promedio general" value="—" icon={Award} />
      </div>

      <Card>
        <h3 className="font-semibold mb-4">Horas de estudio esta semana</h3>
        <WeeklyChart sessions={studySessions} />
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Por curso</h2>
        <div className="flex gap-2 flex-wrap">
          {courses.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCourse(selectedCourse === c.id ? null : c.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedCourse === c.id ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              style={selectedCourse === c.id ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 2px 8px var(--accent-glow)' } : {}}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {selectedCourse && <CourseStats courseId={selectedCourse} />}
    </div>
  )
}

function CourseStats({ courseId }) {
  const { grades, assignments, loading, weightedAvg, neededGrade } = useGrades(courseId)
  const [courseName, setCourseName] = useState('')

  useEffect(() => {
    supabase.from('courses').select('name').eq('id', courseId).single().then(({ data }) => {
      if (data) setCourseName(data.name)
    })
  }, [courseId])

  if (loading) return <ListSkeleton count={2} />

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold tracking-tight">{courseName}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Promedio ponderado</p>
          <p className="text-3xl font-bold mt-1" style={{ color: weightedAvg >= 60 ? 'var(--accent)' : '#ef4444' }}>
            {weightedAvg ? `${Math.round(weightedAvg * 10) / 10}%` : '—'}
          </p>
        </Card>
        <Card>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nota para aprobar</p>
          <p className="text-3xl font-bold mt-1">
            {neededGrade ? `${neededGrade}%` : '—'}
          </p>
        </Card>
        <Card>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Actividades calificadas</p>
          <p className="text-3xl font-bold mt-1">{grades?.length || 0}</p>
        </Card>
      </div>

      <Card>
        <h3 className="font-semibold mb-4">Tendencia de calificaciones</h3>
        <GradeChart grades={grades} assignments={assignments} />
        <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <div className="w-4 h-0.5 bg-red-500" style={{ borderTop: '2px dashed #ef4444' }} />
          <span>Línea de aprobación (60%)</span>
        </div>
      </Card>
    </div>
  )
}
