import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import StatCard from '../../components/charts/StatCard'
import { Users, BookOpen, UsersRound, Calendar, HardDrive, Database } from 'lucide-react'

export default function Sistema() {
  const [stats, setStats] = useState({
    students: 0, teachers: 0, coordinators: 0, admins: 0,
    courses: 0, groups: 0, activePeriod: null,
    storageUsed: '—'
  })

  useEffect(() => {
    const fetchData = async () => {
      const [profilesRes, coursesRes, groupsRes, periodsRes] = await Promise.all([
        supabase.from('profiles').select('role'),
        supabase.from('courses').select('id'),
        supabase.from('groups').select('id'),
        supabase.from('periods').select('name').eq('is_active', true).single()
      ])

      const roles = profilesRes.data || []
      setStats({
        students: roles.filter(r => r.role === 'student').length,
        teachers: roles.filter(r => r.role === 'teacher').length,
        coordinators: roles.filter(r => r.role === 'coordinator').length,
        admins: roles.filter(r => r.role === 'administrator' || r.role === 'superadmin').length,
        courses: coursesRes.data?.length || 0,
        groups: groupsRes.data?.length || 0,
        activePeriod: periodsRes.data?.name || 'Ninguno',
        storageUsed: 'Calculando...'
      })
    }
    fetchData()
  }, [])

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Panel del Sistema</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Estudiantes" value={stats.students} icon={Users} />
        <StatCard title="Profesores" value={stats.teachers} icon={UsersRound} />
        <StatCard title="Coordinadores" value={stats.coordinators} icon={Database} />
        <StatCard title="Administradores" value={stats.admins} icon={Users} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Cursos" value={stats.courses} icon={BookOpen} />
        <StatCard title="Grupos" value={stats.groups} icon={UsersRound} />
        <StatCard title="Período activo" value={stats.activePeriod} icon={Calendar} />
        <StatCard title="Almacenamiento" value={stats.storageUsed} icon={HardDrive} />
      </div>

      <Card>
        <h3 className="font-semibold mb-4">Estado del sistema</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <span className="text-sm">Supabase</span>
            <span className="text-sm font-medium" style={{ color: '#22c55e' }}>Conectado</span>
          </div>
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <span className="text-sm">Base de datos</span>
            <span className="text-sm font-medium" style={{ color: '#22c55e' }}>Activa</span>
          </div>
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <span className="text-sm">Storage</span>
            <span className="text-sm font-medium" style={{ color: '#22c55e' }}>Activo</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm">Realtime</span>
            <span className="text-sm font-medium" style={{ color: '#22c55e' }}>Habilitado</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
