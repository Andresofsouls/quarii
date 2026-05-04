import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function GradeChart({ grades, assignments }) {
  const data = (grades || [])
    .map(g => {
      const assignment = assignments?.find(a => a.id === g.assignment_id)
      return {
        date: g.created_at ? format(new Date(g.created_at), 'dd/MM', { locale: es }) : '',
        score: assignment && g.max_score ? (g.score / g.max_score) * 100 : g.score,
        title: assignment?.title || 'Calificación'
      }
    })
    .filter(d => d.score != null)
    .sort((a, b) => {
      const ga = grades.find(g => {
        const asgn = assignments?.find(a => a.id === g.assignment_id)
        return asgn && d.title === asgn.title
      })
      const gb = grades.find(g => {
        const asgn = assignments?.find(a => a.id === g.assignment_id)
        return asgn && b.title === asgn.title
      })
      return new Date(ga?.created_at) - new Date(gb?.created_at)
    })

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-text-muted">
        <p>No hay calificaciones registradas aún</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(value) => `${Math.round(value)}%`}
          contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
        />
        <ReferenceLine y={60} stroke="#ef4444" strokeDasharray="3 3" label="Aprobación" />
        <Line
          type="monotone"
          dataKey="score"
          stroke="var(--accent)"
          strokeWidth={2}
          dot={{ fill: 'var(--accent)', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
