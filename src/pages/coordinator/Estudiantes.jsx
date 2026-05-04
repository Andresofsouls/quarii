import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { toast } from 'sonner'
import { Search, Download } from 'lucide-react'

export default function Estudiantes() {
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [search, setSearch] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [studentGrades, setStudentGrades] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      const [studentsRes, coursesRes] = await Promise.all([
        supabase.from('profiles').select('id, full_name, created_at').eq('role', 'student'),
        supabase.from('courses').select('id, name')
      ])
      setStudents(studentsRes.data || [])
      setCourses(coursesRes.data || [])
    }
    fetchData()
  }, [])

  const filteredStudents = students.filter(s =>
    s.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  const viewStudent = async (student) => {
    setSelectedStudent(student)
    const { data } = await supabase
      .from('grades')
      .select('*, courses(name), assignments(title)')
      .eq('student_id', student.id)
    setStudentGrades(data || [])
  }

  const exportCSV = () => {
    const headers = ['Nombre', 'Curso', 'Calificación', 'Promedio']
    const rows = []
    students.forEach(s => {
      const grades = studentGrades.filter(g => g.student_id === s.id)
      grades.forEach(g => {
        rows.push([s.full_name, g.courses?.name, g.score, '—'])
      })
    })
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'estudiantes.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Archivo exportado')
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Estudiantes</h1>
        <Button onClick={exportCSV} variant="secondary"><Download className="w-4 h-4 mr-2" /> Exportar CSV</Button>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <Input className="pl-10" placeholder="Buscar estudiante..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          {filteredStudents.map(s => (
            <Card key={s.id} className={`cursor-pointer transition-all ${selectedStudent?.id === s.id ? 'ring-2' : 'hover:shadow-md'}`} style={selectedStudent?.id === s.id ? { ringColor: 'var(--accent)' } : {}} onClick={() => viewStudent(s)}>
              <p className="font-medium">{s.full_name}</p>
            </Card>
          ))}
          {filteredStudents.length === 0 && <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No se encontraron estudiantes</p>}
        </div>

        {selectedStudent && (
          <div className="lg:col-span-2">
            <Card>
              <h3 className="font-semibold mb-4">Historial académico — {selectedStudent.full_name}</h3>
              {studentGrades.length === 0 ? (
                <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>Sin calificaciones registradas</p>
              ) : (
                <div className="space-y-3">
                  {studentGrades.map(g => (
                    <div key={g.id} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <div>
                        <p className="font-medium text-sm">{g.assignments?.title || 'Calificación'}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{g.courses?.name}</p>
                      </div>
                      <span className="font-semibold" style={{ color: g.score / g.max_score >= 0.6 ? 'var(--accent)' : '#ef4444' }}>
                        {g.score}/{g.max_score}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
