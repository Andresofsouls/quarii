import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCourses } from '../../hooks/useCourse'
import Card from '../../components/ui/Card'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { BookOpen, Clock, Users } from 'lucide-react'

export default function Cursos() {
  const { courses, loading } = useCourses()

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Mis Cursos</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Mis Cursos</h1>
      {courses.length === 0 ? (
        <Card className="text-center py-12">
          <BookOpen className="w-12 h-12 mx-auto text-text-muted mb-4" />
          <h3 className="font-semibold text-lg">No estás inscrito en ningún curso</h3>
          <p className="text-text-muted mt-1">Contacta a tu coordinador para inscribirte</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(course => (
            <Link key={course.id} to={`/cursos/${course.id}`}>
              <Card className="hover:shadow-lg transition-shadow h-full">
                <div className="h-32 rounded-xl mb-4 flex items-center justify-center text-white text-3xl font-bold" style={{ backgroundColor: 'var(--accent)' }}>
                  {course.name?.charAt(0)?.toUpperCase() || 'C'}
                </div>
                <h3 className="font-semibold text-lg">{course.name}</h3>
                {course.description && <p className="text-sm text-text-muted mt-1 line-clamp-2">{course.description}</p>}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-text-muted">
                    <Users className="w-4 h-4" />
                    <span>{course.profiles?.full_name || 'Sin profesor'}</span>
                  </div>
                  {course.groups && (
                    <div className="flex items-center gap-2 text-sm text-text-muted">
                      <Clock className="w-4 h-4" />
                      <span>Grupo: {course.groups.name}</span>
                    </div>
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
