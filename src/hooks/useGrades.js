import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { calculateWeightedAverage, calculateNeededGrade } from '../lib/helpers'

export function useGrades(courseId) {
  const { user, role } = useAuth()
  const [grades, setGrades] = useState([])
  const [assignments, setAssignments] = useState([])
  const [components, setComponents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!courseId || !user) return
    const fetchData = async () => {
      try {
        const [gradesRes, assignmentsRes, componentsRes] = await Promise.all([
          role === 'student'
            ? supabase.from('grades').select('*').eq('student_id', user.id).eq('course_id', courseId)
            : supabase.from('grades').select('*').eq('course_id', courseId),
          supabase.from('assignments').select('*').eq('course_id', courseId).eq('status', 'published'),
          supabase.from('grade_components').select('*').eq('course_id', courseId)
        ])
        if (gradesRes.error) throw gradesRes.error
        if (assignmentsRes.error) throw assignmentsRes.error
        if (componentsRes.error) throw componentsRes.error
        setGrades(gradesRes.data || [])
        setAssignments(assignmentsRes.data || [])
        setComponents(componentsRes.data || [])
      } catch (err) {
        console.error('Error fetching grades:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [courseId, user, role])

  const weightedAvg = calculateWeightedAverage(grades, assignments)
  const totalPublishedWeight = assignments.reduce((sum, a) => sum + (Number(a.weight) || 0), 0)
  const remainingWeight = 100 - totalPublishedWeight
  const neededGrade = calculateNeededGrade(weightedAvg, remainingWeight > 0 ? remainingWeight : 0)

  return { grades, assignments, components, loading, weightedAvg, neededGrade, totalPublishedWeight }
}
