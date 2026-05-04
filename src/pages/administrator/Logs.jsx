import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import { formatDate } from '../../lib/helpers'
import { Search } from 'lucide-react'

export default function Logs() {
  const [logs, setLogs] = useState([])
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('')

  useEffect(() => {
    supabase.from('audit_logs').select('*, profiles!audit_logs_actor_id_fkey(full_name)').order('created_at', { ascending: false }).limit(200).then(({ data }) => setLogs(data || []))
  }, [])

  const filteredLogs = logs.filter(l => {
    const matchSearch = !search || l.action?.toLowerCase().includes(search.toLowerCase()) || l.target_table?.toLowerCase().includes(search.toLowerCase()) || l.profiles?.full_name?.toLowerCase().includes(search.toLowerCase())
    const matchAction = !filterAction || l.action === filterAction
    return matchSearch && matchAction
  })

  const actions = [...new Set(logs.map(l => l.action).filter(Boolean))]

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Registro de Actividad</h1>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <Input className="pl-10" placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="px-4 py-2.5 rounded-xl text-sm" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} value={filterAction} onChange={(e) => setFilterAction(e.target.value)}>
          <option value="">Todas las acciones</option>
          {actions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th className="text-left py-3 px-2">Fecha</th>
                <th className="text-left py-3 px-2">Usuario</th>
                <th className="text-left py-3 px-2">Acción</th>
                <th className="text-left py-3 px-2">Tabla</th>
                <th className="text-left py-3 px-2">ID</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.slice(0, 50).map(l => (
                <tr key={l.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td className="py-3 px-2" style={{ color: 'var(--text-muted)' }}>{formatDate(l.created_at)}</td>
                  <td className="py-3 px-2">{l.profiles?.full_name || 'Sistema'}</td>
                  <td className="py-3 px-2"><span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: 'var(--bg-tertiary)' }}>{l.action}</span></td>
                  <td className="py-3 px-2" style={{ color: 'var(--text-muted)' }}>{l.target_table}</td>
                  <td className="py-3 px-2 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{l.target_id?.slice(0, 8)}...</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredLogs.length === 0 && <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No hay registros</p>}
      </Card>
    </div>
  )
}
