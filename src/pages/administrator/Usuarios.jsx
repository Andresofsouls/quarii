import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import { toast } from 'sonner'
import { Search, Edit, Trash2, Key, Ban, Check } from 'lucide-react'

export default function Usuarios() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [editingUser, setEditingUser] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)

  useEffect(() => {
    supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(({ data }) => setUsers(data || []))
  }, [])

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  )

  const changeRole = async (userId, newRole) => {
    if (!confirm('¿Cambiar el rol de este usuario?')) return
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId)
    if (error) { toast.error('Error al cambiar rol'); return }
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
    toast.success('Rol actualizado')
  }

  const resetPassword = async () => {
    if (!newPassword || newPassword.length < 6) { toast.error('Mínimo 6 caracteres'); return }
    toast.info('Para cambiar la contraseña, el usuario debe usar "Recuperar contraseña" en el login o usar la API de Supabase Admin')
    setShowPasswordForm(false)
    setNewPassword('')
  }

  const getRoleLabel = (role) => {
    const labels = { student: 'Estudiante', teacher: 'Profesor', coordinator: 'Coordinador', administrator: 'Administrador', superadmin: 'Superadmin' }
    return labels[role] || role
  }

  const getBadgeColor = (role) => {
    const colors = { student: 'primary', teacher: 'success', coordinator: 'warning', administrator: 'danger', superadmin: 'gray' }
    return colors[role] || 'gray'
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
        <Input className="pl-10" placeholder="Buscar por nombre o rol..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th className="text-left py-3 px-2">Nombre</th>
                <th className="text-left py-3 px-2">Rol</th>
                <th className="text-left py-3 px-2">Creado</th>
                <th className="text-right py-3 px-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: u.accent_color || '#7F77DD' }}>
                        {u.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-medium">{u.full_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    {editingUser === u.id ? (
                      <select
                        className="px-2 py-1 rounded text-sm"
                        style={{ background: 'var(--bg-tertiary)' }}
                        defaultValue={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                      >
                        <option value="student">Estudiante</option>
                        <option value="teacher">Profesor</option>
                        <option value="coordinator">Coordinador</option>
                        <option value="administrator">Administrador</option>
                      </select>
                    ) : (
                      <Badge color={getBadgeColor(u.role)}>{getRoleLabel(u.role)}</Badge>
                    )}
                  </td>
                  <td className="py-3 px-2" style={{ color: 'var(--text-muted)' }}>{u.created_at ? new Date(u.created_at).toLocaleDateString('es-CO') : '—'}</td>
                  <td className="py-3 px-2 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setEditingUser(editingUser === u.id ? null : u.id)} className="p-1.5 rounded-xl transition-colors hover:bg-[var(--hover-bg)]" title="Cambiar rol"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => { setEditingUser(u.id); setShowPasswordForm(true) }} className="p-1.5 rounded-xl transition-colors hover:bg-[var(--hover-bg)]" title="Cambiar contraseña"><Key className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredUsers.length === 0 && <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No se encontraron usuarios</p>}
      </Card>

      {showPasswordForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Cambiar contraseña</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Nota: Las contraseñas se cambian directamente desde Supabase. Envía al usuario el enlace de recuperación.</p>
            <Input label="Nueva contraseña" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
            <div className="flex gap-2 mt-4">
              <Button onClick={resetPassword} variant="primary">Aceptar</Button>
              <Button onClick={() => { setShowPasswordForm(false); setNewPassword('') }} variant="ghost">Cancelar</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
