import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCourse } from '../../hooks/useCourse'
import { useGrades } from '../../hooks/useGrades'
import { supabase } from '../../lib/supabase'
import { formatDate } from '../../lib/helpers'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import GradeChart from '../../components/charts/GradeChart'
import { ListSkeleton } from '../../components/ui/Skeleton'
import { toast } from 'sonner'
import {
  BookOpen, Calendar, FileText, MessageSquare, BarChart3,
  Upload, Clock, CheckCircle, AlertCircle, Download
} from 'lucide-react'

export default function CursoDetalle() {
  const { id } = useParams()
  const { role } = useAuth()
  const { course, loading: courseLoading } = useCourse(id)
  const { grades, assignments, components, loading: gradesLoading, weightedAvg, neededGrade, totalPublishedWeight } = useGrades(id)
  const [materials, setMaterials] = useState([])
  const [questions, setQuestions] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [activeTab, setActiveTab] = useState('notas')
  const [newQuestion, setNewQuestion] = useState('')
  const [fileInput, setFileInput] = useState(null)

  useEffect(() => {
    if (!id) return
    const fetchData = async () => {
      const [materialsRes, questionsRes] = await Promise.all([
        supabase.from('course_materials').select('*').eq('course_id', id).order('created_at', { ascending: false }),
        supabase.from('questions').select('*, profiles!questions_student_id_fkey(full_name)').eq('course_id', id).order('created_at', { ascending: false })
      ])
      setMaterials(materialsRes.data || [])
      setQuestions(questionsRes.data || [])
    }
    fetchData()
  }, [id])

  const tabs = [
    { id: 'notas', label: 'Notas', icon: BarChart3 },
    { id: 'horario', label: 'Horario', icon: Calendar },
    { id: 'actividades', label: 'Actividades', icon: FileText },
    { id: 'materiales', label: 'Materiales', icon: BookOpen },
    { id: 'buazon', label: 'Buzón', icon: MessageSquare }
  ]

  const submitQuestion = async () => {
    if (!newQuestion.trim()) return
    const { error } = await supabase.from('questions').insert({
      course_id: id,
      student_id: null,
      question_text: newQuestion
    })
    if (error) { toast.error('Error al enviar pregunta'); return }
    toast.success('Pregunta enviada')
    setNewQuestion('')
    window.location.reload()
  }

  if (courseLoading) return <ListSkeleton count={3} />

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link to="/cursos" className="transition-colors" style={{ color: 'var(--text-muted)' }}>
          <span className="hover:text-[var(--text-primary)]">← Cursos</span>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">{course?.name}</h1>
      </div>

      <div className="flex gap-2 flex-wrap">
        {tabs.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              style={activeTab === tab.id ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 2px 8px var(--accent-glow)' } : {}}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'notas' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Promedio ponderado</p>
              <p className="text-3xl font-bold mt-1" style={{ color: weightedAvg >= 60 ? 'var(--accent)' : '#ef4444' }}>
                {weightedAvg ? `${Math.round(weightedAvg * 10) / 10}%` : '—'}
              </p>
            </Card>
            <Card>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nota necesaria para aprobar</p>
              <p className="text-3xl font-bold mt-1" style={{ color: neededGrade ? (neededGrade <= 100 ? '#ef4444' : '#10b981') : 'var(--accent)' }}>
                {neededGrade ? `${neededGrade}%` : '—'}
              </p>
            </Card>
            <Card>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Peso calificado</p>
              <p className="text-3xl font-bold mt-1">{totalPublishedWeight}%</p>
              <div className="progress-bg mt-2">
                <div className="progress-bar" style={{ width: `${totalPublishedWeight}%` }} />
              </div>
            </Card>
          </div>

          <Card>
            <h3 className="font-semibold mb-4">Tendencia de calificaciones</h3>
            <GradeChart grades={grades} assignments={assignments} />
          </Card>

          <Card>
            <h3 className="font-semibold mb-4">Calificaciones por actividad</h3>
            {assignments.length === 0 ? (
              <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>No hay actividades publicadas</p>
            ) : (
              <div className="space-y-3">
                {assignments.map(a => {
                  const grade = grades.find(g => g.assignment_id === a.id)
                  return (
                    <div key={a.id} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <div>
                        <p className="font-medium text-sm">{a.title}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Peso: {a.weight}% • Máx: {a.max_score}</p>
                      </div>
                      {grade ? (
                        <Badge color={grade.score / grade.max_score >= 0.6 ? 'success' : 'danger'}>
                          {grade.score}/{grade.max_score}
                        </Badge>
                      ) : (
                        <Badge color="gray">Pendiente</Badge>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'horario' && (
        <Card>
          <h3 className="font-semibold mb-4">Horario del curso</h3>
          {course?.schedule ? (
            <div className="space-y-2">
              {typeof course.schedule === 'string'
                ? <p>{course.schedule}</p>
                : <pre className="text-sm">{JSON.stringify(course.schedule, null, 2)}</pre>
              }
            </div>
          ) : (
            <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>No hay horario definido</p>
          )}
        </Card>
      )}

      {activeTab === 'actividades' && (
        <Card>
          <h3 className="font-semibold mb-4">Actividades</h3>
          {assignments.length === 0 ? (
            <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>No hay actividades</p>
          ) : (
            <div className="space-y-3">
              {assignments.map(a => (
                <div key={a.id} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--accent)' }}>
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{a.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{a.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      <Clock className="w-3 h-3" />
                      {formatDate(a.due_date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'materiales' && (
        <Card>
          <h3 className="font-semibold mb-4">Materiales del curso</h3>
          {materials.length === 0 ? (
            <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>No hay materiales disponibles</p>
          ) : (
            <div className="space-y-3">
              {materials.map(m => (
                <div key={m.id} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                    <div>
                      <p className="font-medium text-sm">{m.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {m.category}{m.week_number ? ` • Semana ${m.week_number}` : ''}
                      </p>
                    </div>
                  </div>
                  <a href={m.file_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:underline" style={{ color: 'var(--accent)' }}>
                    Descargar
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'buazon' && (
        <div className="space-y-6">
          <Card>
            <h3 className="font-semibold mb-4">Hacer una pregunta</h3>
            <textarea
              className="w-full p-4 rounded-xl resize-none"
              rows={3}
              placeholder="Escribe tu pregunta aquí..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
            />
            <Button onClick={submitQuestion} className="mt-3" variant="primary">
              Enviar pregunta
            </Button>
          </Card>

          <Card>
            <h3 className="font-semibold mb-4">Mis preguntas</h3>
            {questions.length === 0 ? (
              <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>No hay preguntas</p>
            ) : (
              <div className="space-y-4">
                {questions.map(q => (
                  <div key={q.id} className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge color={q.status === 'answered' ? 'success' : 'warning'}>
                        {q.status === 'answered' ? 'Respondida' : 'Pendiente'}
                      </Badge>
                      {q.is_public && <Badge>🌐 Pública</Badge>}
                    </div>
                    <p className="text-sm">{q.question_text}</p>
                    {q.answer_text && (
                      <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                        <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>Respuesta:</p>
                        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{q.answer_text}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
