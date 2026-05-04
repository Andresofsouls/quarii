import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { toast } from 'sonner'
import { Plus, Trash2, Users } from 'lucide-react'

export default function Grupos() {
  const [groups, setGroups] = useState([])
  const [periods, setPeriods] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', period_id: '' })

  useEffect(() => {
    const fetchData = async () => {
      const [groupsRes, periodsRes] = await Promise.all([
        supabase.from('groups').select('*, periods(name)').order('created_at', { ascending: false }),
        supabase.from('periods').select('id, name')
      ])
      setGroups(groupsRes.data || [])
      setPeriods(periodsRes.data || [])
    }
    fetchData()
  }, [])

  const saveGroup = async () => {
    if (!formData.name || !formData.period_id) { toast.error('Completa todos los campos'); return }
    const { error } = await supabase.from('groups').insert(formData)
    if (error) { toast.error('Error al guardar'); return }
    setShowForm(false)
    setFormData({ name: '', period_id: '' })
    toast.success('Grupo creado')
    const { data } = await supabase.from('groups').select('*, periods(name)').order('created_at', { ascending: false })
    setGroups(data || [])
  }

  const deleteGroup = async (id) => {
    if (!confirm('¿Eliminar este grupo?')) return
    const { error } = await supabase.from('groups').delete().eq('id', id)
    if (error) { toast.error('Error al eliminar'); return }
    setGroups(prev => prev.filter(g => g.id !== id))
    toast.success('Grupo eliminado')
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Grupos</h1>
        <Button onClick={() => setShowForm(true)} variant="primary"><Plus className="w-4 h-4 mr-2" /> Nuevo grupo</Button>
      </div>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <Input label="Nombre" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Ej: Grupo A" />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Período</label>
              <select className="w-full px-4 py-2.5 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={formData.period_id} onChange={(e) => setFormData({ ...formData, period_id: e.target.value })}>
                <option value="">Seleccionar período</option>
                {periods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <Button onClick={saveGroup} variant="primary">Crear</Button>
              <Button onClick={() => setShowForm(false)} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map(g => (
          <Card key={g.id} className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{g.name}</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{g.periods?.name}</p>
            </div>
            <button onClick={() => deleteGroup(g.id)} className="text-red-500 hover:text-red-700 transition-colors"><Trash2 className="w-4 h-4" /></button>
          </Card>
        ))}
      </div>
    </div>
  )
}
