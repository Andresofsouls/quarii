import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { toast } from 'sonner'
import { Plus, Trash2, Edit } from 'lucide-react'

export default function Comunicados() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ title: '', body: '', target_roles: [] })

  useEffect(() => {
    supabase.from('announcements').select('*').order('created_at', { ascending: false }).then(({ data }) => setAnnouncements(data || []))
  }, [])

  const saveAnnouncement = async () => {
    if (!formData.title || !formData.body) { toast.error('Completa todos los campos'); return }
    let error
    if (editingId) {
      ({ error } = await supabase.from('announcements').update(formData).eq('id', editingId))
    } else {
      ({ error } = await supabase.from('announcements').insert({ ...formData, created_by: user?.id }))
    }
    if (error) { toast.error('Error al guardar'); return }
    setShowForm(false)
    setEditingId(null)
    setFormData({ title: '', body: '', target_roles: [] })
    toast.success(editingId ? 'Comunicado actualizado' : 'Comunicado creado')
    const { data } = await supabase.from('announcements').select('*').order('created_at', { ascending: false })
    setAnnouncements(data || [])
  }

  const deleteAnnouncement = async (id) => {
    if (!confirm('¿Eliminar este comunicado?')) return
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (error) { toast.error('Error al eliminar'); return }
    setAnnouncements(prev => prev.filter(a => a.id !== id))
    toast.success('Comunicado eliminado')
  }

  const toggleRole = (role) => {
    const roles = formData.target_roles.includes(role)
      ? formData.target_roles.filter(r => r !== role)
      : [...formData.target_roles, role]
    setFormData({ ...formData, target_roles: roles })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Comunicados Institucionales</h1>
        <Button onClick={() => { setShowForm(true); setEditingId(null); setFormData({ title: '', body: '', target_roles: [] }) }} variant="primary"><Plus className="w-4 h-4 mr-2" /> Nuevo comunicado</Button>
      </div>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <Input label="Título" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Contenido</label>
              <textarea className="w-full p-4 rounded-xl resize-none" rows={4} value={formData.body} onChange={(e) => setFormData({ ...formData, body: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Destinatarios</label>
              <div className="flex gap-2 flex-wrap">
                {['student', 'teacher', 'coordinator', 'administrator'].map(role => (
                  <button
                    key={role}
                    onClick={() => toggleRole(role)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${formData.target_roles.includes(role) ? 'text-white' : 'text-[var(--text-secondary)]'}`}
                    style={formData.target_roles.includes(role) ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 2px 8px var(--accent-glow)' } : {}}
                  >
                    {role === 'student' ? 'Estudiantes' : role === 'teacher' ? 'Profesores' : role === 'coordinator' ? 'Coordinadores' : 'Administradores'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={saveAnnouncement} variant="primary">{editingId ? 'Actualizar' : 'Publicar'}</Button>
              <Button onClick={() => { setShowForm(false); setEditingId(null) }} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {announcements.map(a => (
          <Card key={a.id}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{a.title}</h3>
                <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{a.body}</p>
                <div className="flex gap-2 mt-2">
                  {(a.target_roles || []).map(r => (
                    <span key={r} className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>{r === 'student' ? 'Estudiantes' : r === 'teacher' ? 'Profesores' : r}</span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditingId(a.id); setFormData({ title: a.title, body: a.body, target_roles: a.target_roles || [] }); setShowForm(true) }} className="p-2 rounded-xl transition-colors hover:bg-[var(--hover-bg)]"><Edit className="w-4 h-4" /></button>
                <button onClick={() => deleteAnnouncement(a.id)} className="p-2 rounded-xl transition-colors hover:bg-[var(--hover-bg)] text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </Card>
        ))}
        {announcements.length === 0 && <Card className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay comunicados</Card>}
      </div>
    </div>
  )
}
