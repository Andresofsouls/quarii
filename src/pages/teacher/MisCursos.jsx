import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCourses } from '../../hooks/useCourse'
import Card from '../../components/ui/Card'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { BookOpen, Users, FileText } from 'lucide-react'

export default function MisCursos() {
  const { courses, loading } = useCourses()

  if (loading) {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold tracking-tight">Mis Cursos</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Mis Cursos</h1>
      {courses.length === 0 ? (
        <Card className="text-center py-12">
          <BookOpen className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h3 className="font-semibold text-lg">No tienes cursos asignados</h3>
          <p className="mt-1" style={{ color: 'var(--text-muted)' }}>Contacta a tu coordinador para asignarte cursos</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(course => (
            <Link key={course.id} to={`/mis-cursos/${course.id}`}>
              <Card className="hover:shadow-lg transition-shadow h-full">
                <div className="h-32 rounded-xl mb-4 flex items-center justify-center text-white text-3xl font-bold" style={{ backgroundColor: 'var(--accent)' }}>
                  {course.name?.charAt(0)?.toUpperCase() || 'C'}
                </div>
                <h3 className="font-semibold text-lg">{course.name}</h3>
                {course.description && <p className="text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{course.description}</p>}
                <div className="mt-4 flex gap-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                  {course.groups && (
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" />{course.groups.name}</span>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
