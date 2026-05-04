import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, AlertTriangle } from 'lucide-react'

export default function AsignaturasAdmin() {
  const [courses, setCourses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [groups, setGroups] = useState([])
  const [periods, setPeriods] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ name: '', description: '', teacher_id: '', group_id: '', period_id: '', schedule: '' })
  const [showWarning, setShowWarning] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const [coursesRes, teachersRes, groupsRes, periodsRes] = await Promise.all([
        supabase.from('courses').select('*, profiles!courses_teacher_id_fkey(full_name), groups(name), periods(name)').order('created_at', { ascending: false }),
        supabase.from('profiles').select('id, full_name').eq('role', 'teacher'),
        supabase.from('groups').select('id, name'),
        supabase.from('periods').select('id, name')
      ])
      setCourses(coursesRes.data || [])
      setTeachers(teachersRes.data || [])
      setGroups(groupsRes.data || [])
      setPeriods(periodsRes.data || [])
    }
    fetchData()
  }, [])

  const saveCourse = async () => {
    if (!formData.name) { toast.error('Ingresa un nombre'); return }
    let error
    if (editingId) {
      ({ error } = await supabase.from('courses').update(formData).eq('id', editingId))
    } else {
      ({ error } = await supabase.from('courses').insert(formData))
    }
    if (error) { toast.error('Error al guardar'); return }
    setShowForm(false)
    setShowWarning(false)
    setEditingId(null)
    setFormData({ name: '', description: '', teacher_id: '', group_id: '', period_id: '', schedule: '' })
    toast.success(editingId ? 'Curso actualizado' : 'Curso creado')
    const { data } = await supabase.from('courses').select('*, profiles!courses_teacher_id_fkey(full_name), groups(name), periods(name)').order('created_at', { ascending: false })
    setCourses(data || [])
  }

  const deleteCourse = async (id) => {
    setShowWarning(true)
    setTimeout(() => {
      if (showWarning) {
        supabase.from('courses').delete().eq('id', id).then(({ error }) => {
          if (error) { toast.error('Error al eliminar'); return }
          setCourses(prev => prev.filter(c => c.id !== id))
          toast.success('Curso eliminado')
        })
      }
    }, 3000)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-5 h-5" style={{ color: '#eab308' }} />
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Esta sección es solo para corrección de errores. Ten cuidado con las acciones destructivas.
        </p>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Asignaturas (Admin)</h1>
        <Button onClick={() => { setShowForm(true); setEditingId(null); setFormData({ name: '', description: '', teacher_id: '', group_id: '', period_id: '', schedule: '' }) }} variant="primary"><Plus className="w-4 h-4 mr-2" /> Nueva asignatura</Button>
      </div>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <Input label="Nombre" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input label="Descripción" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Profesor</label>
                <select className="w-full px-4 py-2.5 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={formData.teacher_id} onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}>
                  <option value="">Sin asignar</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Grupo</label>
                <select className="w-full px-4 py-2.5 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={formData.group_id} onChange={(e) => setFormData({ ...formData, group_id: e.target.value })}>
                  <option value="">Sin asignar</option>
                  {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Período</label>
                <select className="w-full px-4 py-2.5 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={formData.period_id} onChange={(e) => setFormData({ ...formData, period_id: e.target.value })}>
                  <option value="">Sin asignar</option>
                  {periods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <Input label="Horario" value={formData.schedule} onChange={(e) => setFormData({ ...formData, schedule: e.target.value })} />
            <div className="flex gap-2">
              <Button onClick={saveCourse} variant="primary">{editingId ? 'Actualizar' : 'Crear'}</Button>
              <Button onClick={() => { setShowForm(false); setEditingId(null) }} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {courses.map(c => (
          <Card key={c.id} className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{c.name}</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {c.profiles?.full_name || 'Sin profesor'} • {c.groups?.name || 'Sin grupo'}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditingId(c.id); setFormData({ name: c.name, description: c.description || '', teacher_id: c.teacher_id || '', group_id: c.group_id || '', period_id: c.period_id || '', schedule: typeof c.schedule === 'string' ? c.schedule : '' }); setShowForm(true) }} className="p-2 rounded-xl transition-colors hover:bg-[var(--hover-bg)]"><Edit className="w-4 h-4" /></button>
              <button onClick={() => deleteCourse(c.id)} className="p-2 rounded-xl transition-colors hover:bg-[var(--hover-bg)] text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
