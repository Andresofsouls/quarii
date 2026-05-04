import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { ACCENT_COLORS } from '../../lib/constants'
import { getInitials } from '../../lib/helpers'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { toast } from 'sonner'
import { Camera, User, Mail, FileText } from 'lucide-react'

export default function Perfil() {
  const { profile, updateProfile } = useAuth()
  const { accentColor, setAccent } = useTheme()
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    contact_info: profile?.contact_info || {}
  })
  const [avatarFile, setAvatarFile] = useState(null)

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fileExt = file.name.split('.').pop()
    const fileName = `${profile.id}/${Date.now()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file, { upsert: true })
    if (uploadError) { toast.error('Error al subir avatar'); return }
    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
    await updateProfile({ avatar_url: data.publicUrl })
    toast.success('Avatar actualizado')
  }

  const handleSave = async () => {
    try {
      await updateProfile({
        full_name: formData.full_name,
        bio: formData.bio,
        contact_info: formData.contact_info
      })
      toast.success('Perfil actualizado')
      setEditing(false)
    } catch (err) {
      toast.error('Error al actualizar')
    }
  }

  return (
      <div className="space-y-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Mi Perfil</h1>

        {/* Profile Card */}
        <Card>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="relative">
              <div
                className="w-28 h-28 rounded-2xl flex items-center justify-center text-white text-4xl font-bold"
                style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}99)` }}
              >
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full rounded-2xl object-cover" />
                ) : (
                  getInitials(profile?.full_name)
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl glass flex items-center justify-center cursor-pointer shadow-md hover:scale-110 transition-transform">
                <Camera className="w-4 h-4 text-[var(--text-secondary)]" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold tracking-tight">{profile?.full_name}</h2>
              <p className="text-[var(--text-secondary)] capitalize mt-1">
                {profile?.role === 'student' ? 'Estudiante' : profile?.role === 'teacher' ? 'Profesor' : profile?.role === 'coordinator' ? 'Coordinador' : profile?.role === 'administrator' ? 'Administrador' : profile?.role}
              </p>
              {profile?.bio && <p className="text-sm text-[var(--text-secondary)] mt-3">{profile.bio}</p>}
            </div>
          </div>
        </Card>

        {/* Personal Info */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold tracking-tight">Información personal</h3>
            <Button onClick={() => setEditing(!editing)} variant="ghost" size="sm">
              {editing ? 'Cancelar' : 'Editar'}
            </Button>
          </div>
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-glow)' }}>
                <User className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              </div>
              {editing ? (
                <Input value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} className="flex-1" />
              ) : (
                <span className="font-medium">{profile?.full_name}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-glow)' }}>
                <Mail className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              </div>
              <span className="text-[var(--text-secondary)]">{profile?.contact_info?.email || 'Sin correo'}</span>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--accent-glow)' }}>
                <FileText className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              </div>
              {editing ? (
                <textarea
                  className="flex-1 p-4 rounded-xl resize-none text-sm"
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Cuéntanos sobre ti..."
                />
              ) : (
                <span className="text-[var(--text-secondary)]">{profile?.bio || 'Sin biografía'}</span>
              )}
            </div>
            {editing && (
              <Button onClick={handleSave} variant="primary" className="w-full py-3">Guardar cambios</Button>
            )}
          </div>
        </Card>

        {/* Accent Color */}
        <Card>
          <h3 className="text-lg font-semibold tracking-tight mb-4">Color de acento</h3>
          <div className="flex gap-3 flex-wrap">
            {ACCENT_COLORS.map(color => (
              <button
                key={color}
                onClick={() => setAccent(color)}
                className={`w-10 h-10 rounded-xl transition-all ${accentColor === color ? 'ring-2 ring-offset-2 scale-110' : 'hover:scale-110'}`}
                style={{ backgroundColor: color, '--tw-ring-color': color }}
              />
            ))}
          </div>
        </Card>
      </div>
  )
}
