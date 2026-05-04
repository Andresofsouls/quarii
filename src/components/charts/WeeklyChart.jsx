import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function WeeklyChart({ sessions }) {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const data = days.map((day, i) => {
    const daySessions = sessions?.filter(s => {
      const d = new Date(s.date)
      const jsDay = d.getDay()
      const adjustedDay = jsDay === 0 ? 6 : jsDay - 1
      return adjustedDay === i
    }) || []
    const totalMinutes = daySessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0)
    return { day, hours: Math.round((totalMinutes / 60) * 10) / 10 }
  })

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} label={{ value: 'Horas', angle: -90, position: 'insideLeft', fontSize: 12 }} />
        <Tooltip
          formatter={(value) => `${value}h`}
          contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
        />
        <Bar dataKey="hours" fill="var(--accent)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
