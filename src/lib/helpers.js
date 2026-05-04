import { format, parseISO, isPast, isToday, isFuture, startOfWeek, endOfWeek, addDays } from 'date-fns'
import { es } from 'date-fns/locale'

export const formatDate = (date) => {
  if (!date) return ''
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return format(d, 'dd/MM/yyyy', { locale: es })
}

export const formatDateTime = (date) => {
  if (!date) return ''
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return format(d, 'dd/MM/yyyy HH:mm', { locale: es })
}

export const formatTime = (date) => {
  if (!date) return ''
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return format(d, 'HH:mm', { locale: es })
}

export const isDatePast = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return isPast(d) && !isToday(d)
}

export const isDateToday = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return isToday(d)
}

export const isDateFuture = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return isFuture(d) && !isToday(d)
}

export const getWeekRange = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  return {
    start: startOfWeek(d, { locale: es }),
    end: endOfWeek(d, { locale: es })
  }
}

export const getWeekDays = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : new Date(date)
  const start = startOfWeek(d, { locale: es })
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export const calculateWeightedAverage = (grades, assignments) => {
  if (!grades?.length || !assignments?.length) return null
  let totalWeight = 0
  let weightedSum = 0
  grades.forEach(grade => {
    const assignment = assignments.find(a => a.id === grade.assignment_id)
    if (assignment && assignment.weight && grade.score != null) {
      const normalizedScore = (grade.score / grade.max_score) * 100
      weightedSum += normalizedScore * assignment.weight
      totalWeight += assignment.weight
    }
  })
  return totalWeight > 0 ? weightedSum / totalWeight : null
}

export const calculateNeededGrade = (currentAvg, remainingWeight, passingGrade = 60) => {
  if (!currentAvg || !remainingWeight || remainingWeight <= 0) return null
  const needed = (passingGrade - currentAvg * (100 - remainingWeight) / 100) / (remainingWeight / 100)
  return needed > 100 ? null : Math.round(needed * 10) / 10
}

export const getRoleLabel = (role) => {
  const labels = {
    student: 'Estudiante',
    teacher: 'Profesor',
    coordinator: 'Coordinador',
    administrator: 'Administrador',
    superadmin: 'Superadmin'
  }
  return labels[role] || role
}

export const getEventColor = (type) => {
  const colors = {
    personal: '#8b5cf6',
    assignment: '#6366f1',
    exam: '#ef4444',
    class: '#10b981',
    institutional: '#f59e0b'
  }
  return colors[type] || '#6366f1'
}

export const getInitials = (name) => {
  if (!name) return '??'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export const debounce = (fn, ms = 300) => {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => fn(...args), ms)
  }
}
