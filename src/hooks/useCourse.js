import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useCourses() {
  const { user, role } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return
    const fetchCourses = async () => {
      try {
        let query
        if (role === 'student') {
          const { data: enrollments } = await supabase
            .from('enrollments')
            .select('course_id')
            .eq('student_id', user.id)
          const courseIds = enrollments?.map(e => e.course_id) || []
          if (courseIds.length === 0) { setCourses([]); return }
          query = supabase.from('courses').select('*, profiles!courses_teacher_id_fkey(full_name), groups(name)').in('id', courseIds)
        } else if (role === 'teacher') {
          query = supabase.from('courses').select('*, profiles!courses_teacher_id_fkey(full_name), groups(name)').eq('teacher_id', user.id)
        } else {
          query = supabase.from('courses').select('*, profiles!courses_teacher_id_fkey(full_name), groups(name)')
        }
        const { data, error: err } = await query
        if (err) throw err
        setCourses(data || [])
      } catch (err) {
        setError(err.message)
        setCourses([])
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [user, role])

  return { courses, loading, error, refetch: () => window.location.reload() }
}

export function useCourse(id) {
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    const fetchCourse = async () => {
      try {
        const { data, error: err } = await supabase
          .from('courses')
          .select('*, profiles!courses_teacher_id_fkey(full_name), groups(name), periods(name)')
          .eq('id', id)
          .single()
        if (err) throw err
        setCourse(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [id])

  return { course, loading, error }
}
