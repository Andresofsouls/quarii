import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import { toast } from 'sonner'
import { Plus, Trash2, Upload } from 'lucide-react'

export default function Inscripciones() {
  const [enrollments, setEnrollments] = useState([])
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ student_id: '', course_id: '' })

  useEffect(() => {
    const fetchData = async () => {
      const [enrollmentsRes, studentsRes, coursesRes] = await Promise.all([
        supabase.from('enrollments').select('*, profiles!enrollments_student_id_fkey(full_name), courses(name)').order('created_at', { ascending: false }),
        supabase.from('profiles').select('id, full_name').eq('role', 'student'),
        supabase.from('courses').select('id, name')
      ])
      setEnrollments(enrollmentsRes.data || [])
      setStudents(studentsRes.data || [])
      setCourses(coursesRes.data || [])
    }
    fetchData()
  }, [])

  const enroll = async () => {
    if (!formData.student_id || !formData.course_id) { toast.error('Selecciona estudiante y curso'); return }
    const exists = enrollments.find(e => e.student_id === formData.student_id && e.course_id === formData.course_id)
    if (exists) { toast.error('El estudiante ya está inscrito'); return }
    const { error } = await supabase.from('enrollments').insert(formData)
    if (error) { toast.error('Error al inscribir'); return }
    setShowForm(false)
    setFormData({ student_id: '', course_id: '' })
    toast.success('Estudiante inscrito')
    const { data } = await supabase.from('enrollments').select('*, profiles!enrollments_student_id_fkey(full_name), courses(name)').order('created_at', { ascending: false })
    setEnrollments(data || [])
  }

  const unenroll = async (id) => {
    if (!confirm('¿Desinscribir a este estudiante?')) return
    const { error } = await supabase.from('enrollments').delete().eq('id', id)
    if (error) { toast.error('Error al desinscribir'); return }
    setEnrollments(prev => prev.filter(e => e.id !== id))
    toast.success('Estudiante desinscrito')
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Inscripciones</h1>
        <Button onClick={() => setShowForm(true)} variant="primary"><Plus className="w-4 h-4 mr-2" /> Inscribir estudiante</Button>
      </div>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Estudiante</label>
              <select className="w-full px-4 py-2.5 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={formData.student_id} onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}>
                <option value="">Seleccionar estudiante</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Curso</label>
              <select className="w-full px-4 py-2.5 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={formData.course_id} onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}>
                <option value="">Seleccionar curso</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <Button onClick={enroll} variant="primary">Inscribir</Button>
              <Button onClick={() => setShowForm(false)} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th className="text-left py-3 px-2">Estudiante</th>
                <th className="text-left py-3 px-2">Curso</th>
                <th className="text-right py-3 px-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td className="py-3 px-2">{e.profiles?.full_name}</td>
                  <td className="py-3 px-2">{e.courses?.name}</td>
                  <td className="py-3 px-2 text-right">
                    <button onClick={() => unenroll(e.id)} className="text-red-500 hover:text-red-700 transition-colors"><Trash2 className="w-4 h-4 inline" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {enrollments.length === 0 && <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay inscripciones</p>}
      </Card>
    </div>
  )
}
