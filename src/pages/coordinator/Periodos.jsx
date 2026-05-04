import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import { toast } from 'sonner'
import { formatDate } from '../../lib/helpers'
import { Plus, Edit, Trash2, Check, X as XIcon } from 'lucide-react'
import { format } from 'date-fns'

export default function Periodos() {
  const [periods, setPeriods] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ name: '', start_date: '', end_date: '' })

  useEffect(() => {
    supabase.from('periods').select('*').order('created_at', { ascending: false }).then(({ data }) => setPeriods(data || []))
  }, [])

  const savePeriod = async () => {
    if (!formData.name || !formData.start_date || !formData.end_date) { toast.error('Completa todos los campos'); return }
    let error
    if (editingId) {
      ({ error } = await supabase.from('periods').update(formData).eq('id', editingId))
    } else {
      ({ error } = await supabase.from('periods').insert(formData))
    }
    if (error) { toast.error('Error al guardar'); return }
    setShowForm(false)
    setEditingId(null)
    setFormData({ name: '', start_date: '', end_date: '' })
    toast.success(editingId ? 'Período actualizado' : 'Período creado')
    const { data } = await supabase.from('periods').select('*').order('created_at', { ascending: false })
    setPeriods(data || [])
  }

  const deletePeriod = async (id) => {
    if (!confirm('¿Eliminar este período?')) return
    const { error } = await supabase.from('periods').delete().eq('id', id)
    if (error) { toast.error('Error al eliminar'); return }
    setPeriods(prev => prev.filter(p => p.id !== id))
    toast.success('Período eliminado')
  }

  const setActivePeriod = async (id) => {
    await supabase.from('periods').update({ is_active: false })
    const { error } = await supabase.from('periods').update({ is_active: true }).eq('id', id)
    if (error) { toast.error('Error'); return }
    toast.success('Período activo actualizado')
    const { data } = await supabase.from('periods').select('*').order('created_at', { ascending: false })
    setPeriods(data || [])
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Períodos Académicos</h1>
        <Button onClick={() => { setShowForm(true); setEditingId(null); setFormData({ name: '', start_date: '', end_date: '' }) }} variant="primary">
          <Plus className="w-4 h-4 mr-2" /> Nuevo período
        </Button>
      </div>

      {showForm && (
        <Card>
          <div className="space-y-4">
            <Input label="Nombre" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Ej: 2026-1" />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Fecha inicio" type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
              <Input label="Fecha fin" type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <Button onClick={savePeriod} variant="primary">{editingId ? 'Actualizar' : 'Crear'}</Button>
              <Button onClick={() => { setShowForm(false); setEditingId(null) }} variant="ghost">Cancelar</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {periods.map(p => (
          <Card key={p.id} className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-semibold">{p.name}</h3>
                {p.is_active && <Badge color="success">Activo</Badge>}
              </div>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{formatDate(p.start_date)} — {formatDate(p.end_date)}</p>
            </div>
            <div className="flex items-center gap-2">
              {!p.is_active && <Button onClick={() => setActivePeriod(p.id)} size="sm" variant="ghost">Activar</Button>}
              <button onClick={() => { setEditingId(p.id); setFormData({ name: p.name, start_date: p.start_date?.split('T')[0], end_date: p.end_date?.split('T')[0] }); setShowForm(true) }} className="p-2 rounded-xl transition-colors hover:bg-[var(--hover-bg)]"><Edit className="w-4 h-4" /></button>
              <button onClick={() => deletePeriod(p.id)} className="p-2 rounded-xl transition-colors hover:bg-[var(--hover-bg)] text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
