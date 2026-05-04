import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCourse } from '../../hooks/useCourse'
import { supabase } from '../../lib/supabase'
import { formatDate } from '../../lib/helpers'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import { toast } from 'sonner'
import {
  BookOpen, Calendar, FileText, MessageSquare, BarChart3,
  Upload, Plus, Trash2, Edit, Save, X, Download, Users, Check
} from 'lucide-react'

export default function TeacherCursoDetalle() {
  const { id } = useParams()
  const { user } = useAuth()
  const { course, loading: courseLoading } = useCourse(id)
  const [activeTab, setActiveTab] = useState('materiales')
  const [materials, setMaterials] = useState([])
  const [assignments, setAssignments] = useState([])
  const [questions, setQuestions] = useState([])
  const [students, setStudents] = useState([])
  const [grades, setGrades] = useState([])

  useEffect(() => {
    if (!id) return
    const fetchData = async () => {
      const [materialsRes, assignmentsRes, questionsRes] = await Promise.all([
        supabase.from('course_materials').select('*').eq('course_id', id).order('created_at', { ascending: false }),
        supabase.from('assignments').select('*').eq('course_id', id).order('created_at', { ascending: false }),
        supabase.from('questions').select('*, profiles!questions_student_id_fkey(full_name, avatar_url)').eq('course_id', id).order('created_at', { ascending: false })
      ])
      setMaterials(materialsRes.data || [])
      setAssignments(assignmentsRes.data || [])
      setQuestions(questionsRes.data || [])
    }
    fetchData()
  }, [id])

  const tabs = [
    { id: 'materiales', label: 'Materiales', icon: BookOpen },
    { id: 'actividades', label: 'Actividades', icon: FileText },
    { id: 'calificaciones', label: 'Calificaciones', icon: BarChart3 },
    { id: 'buazon', label: 'Buzón', icon: MessageSquare }
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link to="/mis-cursos" className="transition-colors" style={{ color: 'var(--text-muted)' }}>
          <span className="hover:text-[var(--text-primary)]">← Mis Cursos</span>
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

      {activeTab === 'materiales' && <MaterialsTab courseId={id} materials={materials} setMaterials={setMaterials} userId={user?.id} />}
      {activeTab === 'actividades' && <AssignmentsTab courseId={id} assignments={assignments} setAssignments={setAssignments} userId={user?.id} />}
      {activeTab === 'calificaciones' && <GradesTab courseId={id} assignments={assignments} />}
      {activeTab === 'buazon' && <QuestionsTab questions={questions} setQuestions={setQuestions} userId={user?.id} />}
    </div>
  )
}

function MaterialsTab({ courseId, materials, setMaterials, userId }) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', category: '', week_number: '', file_url: '' })

  const uploadMaterial = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fileExt = file.name.split('.').pop()
    const fileName = `${courseId}/${Date.now()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('materials').upload(fileName, file)
    if (uploadError) { toast.error('Error al subir'); return }
    const { data } = supabase.storage.from('materials').getPublicUrl(fileName)
    setFormData({ ...formData, file_url: data.publicUrl })
    toast.success('Archivo subido')
  }

  const saveMaterial = async () => {
    if (!formData.title) { toast.error('Ingresa un título'); return }
    const { data, error } = await supabase.from('course_materials').insert({
      course_id: courseId,
      title: formData.title,
      category: formData.category,
      week_number: formData.week_number ? parseInt(formData.week_number) : null,
      file_url: formData.file_url,
      uploaded_by: userId
    }).select().single()
    if (error) { toast.error('Error al guardar'); return }
    setMaterials(prev => [data, ...prev])
    setFormData({ title: '', category: '', week_number: '', file_url: '' })
    setShowForm(false)
    toast.success('Material agregado')
  }

  const deleteMaterial = async (matId) => {
    if (!confirm('¿Eliminar este material?')) return
    const { error } = await supabase.from('course_materials').delete().eq('id', matId)
    if (error) { toast.error('Error al eliminar'); return }
    setMaterials(prev => prev.filter(m => m.id !== matId))
    toast.success('Material eliminado')
  }

  return (
    <div className="space-y-4">
      <Button onClick={() => setShowForm(!showForm)} variant="primary">
        <Plus className="w-4 h-4 mr-2" /> Agregar material
      </Button>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <Input label="Título" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Categoría" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} placeholder="Ej: Teoría, Práctica" />
              <Input label="Semana" type="number" value={formData.week_number} onChange={(e) => setFormData({ ...formData, week_number: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Archivo</label>
              <div className="flex gap-2">
                <label className="cursor-pointer px-4 py-2.5 rounded-xl text-sm transition-colors" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                  <Upload className="w-4 h-4 inline mr-1" /> Subir archivo
                  <input type="file" className="hidden" onChange={uploadMaterial} />
                </label>
                {formData.file_url && <span className="text-sm self-center" style={{ color: 'var(--text-muted)' }}>Archivo seleccionado</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={saveMaterial} variant="primary">Guardar</Button>
              <Button onClick={() => setShowForm(false)} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      {materials.length === 0 ? (
        <Card className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay materiales aún</Card>
      ) : (
        <div className="space-y-3">
          {materials.map(m => (
            <Card key={m.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                <div>
                  <p className="font-medium text-sm">{m.title}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.category}{m.week_number ? ` • Semana ${m.week_number}` : ''}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a href={m.file_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:underline" style={{ color: 'var(--accent)' }}>Descargar</a>
                <button onClick={() => deleteMaterial(m.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function AssignmentsTab({ courseId, assignments, setAssignments, userId }) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', description: '', due_date: '', weight: '', max_score: '100' })

  const saveAssignment = async () => {
    if (!formData.title || !formData.due_date) { toast.error('Completa los campos requeridos'); return }
    const { data, error } = await supabase.from('assignments').insert({
      course_id: courseId,
      title: formData.title,
      description: formData.description,
      due_date: new Date(formData.due_date).toISOString(),
      weight: parseFloat(formData.weight) || 0,
      max_score: parseFloat(formData.max_score) || 100,
      status: 'published',
      created_by: userId
    }).select().single()
    if (error) { toast.error('Error al guardar'); return }
    setAssignments(prev => [data, ...prev])
    setFormData({ title: '', description: '', due_date: '', weight: '', max_score: '100' })
    setShowForm(false)
    toast.success('Actividad creada')
  }

  const deleteAssignment = async (id) => {
    if (!confirm('¿Eliminar esta actividad?')) return
    const { error } = await supabase.from('assignments').delete().eq('id', id)
    if (error) { toast.error('Error al eliminar'); return }
    setAssignments(prev => prev.filter(a => a.id !== id))
    toast.success('Actividad eliminada')
  }

  return (
    <div className="space-y-4">
      <Button onClick={() => setShowForm(!showForm)} variant="primary">
        <Plus className="w-4 h-4 mr-2" /> Nueva actividad
      </Button>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <Input label="Título" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            <Input label="Descripción" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            <div className="grid grid-cols-3 gap-4">
              <Input label="Fecha límite" type="datetime-local" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} required />
              <Input label="Peso (%)" type="number" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} />
              <Input label="Puntaje máximo" type="number" value={formData.max_score} onChange={(e) => setFormData({ ...formData, max_score: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <Button onClick={saveAssignment} variant="primary">Crear</Button>
              <Button onClick={() => setShowForm(false)} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      {assignments.length === 0 ? (
        <Card className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay actividades</Card>
      ) : (
        <div className="space-y-3">
          {assignments.map(a => (
            <Card key={a.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{a.title}</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{a.description}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  Vence: {formatDate(a.due_date)} • Peso: {a.weight}% • Máx: {a.max_score}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge color={a.status === 'published' ? 'success' : 'gray'}>{a.status === 'published' ? 'Publicada' : a.status === 'draft' ? 'Borrador' : 'Cerrada'}</Badge>
                <button onClick={() => deleteAssignment(a.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function GradesTab({ courseId, assignments }) {
  const [students, setStudents] = useState([])
  const [grades, setGrades] = useState([])
  const [editingCell, setEditingCell] = useState(null)
  const [editValue, setEditValue] = useState('')

  useEffect(() => {
    if (!courseId) return
    const fetchData = async () => {
      const [enrollmentsRes, gradesRes] = await Promise.all([
        supabase.from('enrollments').select('student_id, profiles(full_name)').eq('course_id', courseId),
        supabase.from('grades').select('*').eq('course_id', courseId)
      ])
      setStudents(enrollmentsRes.data || [])
      setGrades(gradesRes.data || [])
    }
    fetchData()
  }, [courseId])

  const startEdit = (studentId, assignmentId) => {
    const existing = grades.find(g => g.student_id === studentId && g.assignment_id === assignmentId)
    setEditingCell({ studentId, assignmentId })
    setEditValue(existing?.score?.toString() || '')
  }

  const saveGrade = async () => {
    if (!editingCell) return
    const existing = grades.find(g => g.student_id === editingCell.studentId && g.assignment_id === editingCell.assignmentId)
    const assignment = assignments.find(a => a.id === editingCell.assignmentId)
    const gradeData = {
      student_id: editingCell.studentId,
      course_id: courseId,
      assignment_id: editingCell.assignmentId,
      score: parseFloat(editValue) || 0,
      max_score: assignment?.max_score || 100
    }
    let error
    if (existing) {
      ({ error } = await supabase.from('grades').update(gradeData).eq('id', existing.id))
    } else {
      ({ error } = await supabase.from('grades').insert(gradeData))
    }
    if (error) { toast.error('Error al guardar'); return }
    setEditingCell(null)
    const { data: updatedGrades } = await supabase.from('grades').select('*').eq('course_id', courseId)
    setGrades(updatedGrades || [])
    toast.success('Calificación guardada')
  }

  return (
    <Card>
      <h3 className="font-semibold mb-4">Calificaciones</h3>
      {students.length === 0 ? (
        <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay estudiantes inscritos</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th className="text-left py-3 px-2">Estudiante</th>
                {assignments.map(a => (
                  <th key={a.id} className="text-center py-3 px-2 min-w-[100px]">{a.title}</th>
                ))}
                <th className="text-center py-3 px-2">Promedio</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => {
                const studentGrades = grades.filter(g => g.student_id === s.student_id)
                const avg = studentGrades.length > 0
                  ? Math.round(studentGrades.reduce((sum, g) => sum + ((g.score / g.max_score) * 100), 0) / studentGrades.length)
                  : null
                return (
                  <tr key={s.student_id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td className="py-3 px-2 font-medium">{s.profiles?.full_name}</td>
                    {assignments.map(a => {
                      const grade = studentGrades.find(g => g.assignment_id === a.id)
                      const isEditing = editingCell?.studentId === s.student_id && editingCell?.assignmentId === a.id
                      return (
                        <td key={a.id} className="text-center py-3 px-2">
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <input
                                className="w-16 px-2 py-1 rounded text-center text-sm"
                                style={{ background: 'var(--bg-tertiary)' }}
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                autoFocus
                              />
                              <button onClick={saveGrade}><Check className="w-4 h-4 text-green-500" /></button>
                              <button onClick={() => setEditingCell(null)}><X className="w-4 h-4 text-red-500" /></button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEdit(s.student_id, a.id)}
                              className="px-2 py-1 rounded min-w-[60px] transition-colors hover:bg-[var(--hover-bg)]"
                            >
                              {grade ? `${grade.score}/${grade.max_score}` : '—'}
                            </button>
                          )}
                        </td>
                      )
                    })}
                    <td className="text-center py-3 px-2 font-semibold" style={{ color: avg >= 60 ? 'var(--accent)' : '#ef4444' }}>
                      {avg ? `${avg}%` : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function QuestionsTab({ questions, setQuestions, userId }) {
  const [answerText, setAnswerText] = useState({})
  const [answeringId, setAnsweringId] = useState(null)

  const answerQuestion = async (questionId, isPublic) => {
    if (!answerText[questionId]?.trim()) return
    const { error } = await supabase.from('questions').update({
      answer_text: answerText[questionId],
      status: 'answered',
      answered_by: userId,
      answered_at: new Date().toISOString(),
      is_public: isPublic
    }).eq('id', questionId)
    if (error) { toast.error('Error al responder'); return }
    setAnsweringId(null)
    setAnswerText({ ...answerText, [questionId]: '' })
    const { data } = await supabase.from('questions').select('*, profiles!questions_student_id_fkey(full_name, avatar_url)').eq('course_id', questions[0]?.course_id).order('created_at', { ascending: false })
    setQuestions(data || [])
    toast.success('Pregunta respondida')
  }

  return (
    <div className="space-y-4">
      {questions.length === 0 ? (
        <Card className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay preguntas</Card>
      ) : (
        questions.map(q => (
          <Card key={q.id}>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'var(--bg-tertiary)' }}>
                {q.profiles?.full_name?.charAt(0) || '?'}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{q.profiles?.full_name}</p>
                <p className="mt-1">{q.question_text}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge color={q.status === 'answered' ? 'success' : 'warning'}>
                    {q.status === 'answered' ? 'Respondida' : 'Pendiente'}
                  </Badge>
                  {q.is_public && <Badge>🌐 Pública</Badge>}
                </div>
                {q.answer_text && (
                  <div className="mt-3 p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                    <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>Respuesta:</p>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{q.answer_text}</p>
                  </div>
                )}
                {q.status === 'pending' && (
                  <div className="mt-3">
                    {answeringId === q.id ? (
                      <div className="space-y-2">
                        <textarea
                          className="w-full p-4 rounded-xl text-sm resize-none"
                          rows={2}
                          value={answerText[q.id] || ''}
                          onChange={(e) => setAnswerText({ ...answerText, [q.id]: e.target.value })}
                          placeholder="Escribe tu respuesta..."
                        />
                        <div className="flex gap-2">
                          <Button onClick={() => answerQuestion(q.id, true)} size="sm" variant="primary">Responder (pública)</Button>
                          <Button onClick={() => answerQuestion(q.id, false)} size="sm" variant="secondary">Responder (privada)</Button>
                          <Button onClick={() => setAnsweringId(null)} size="sm" variant="ghost">Cancelar</Button>
                        </div>
                      </div>
                    ) : (
                      <Button onClick={() => setAnsweringId(q.id)} size="sm" variant="secondary">Responder</Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  )
}
