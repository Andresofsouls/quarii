export default function StatCard({ title, value, subtitle, icon: Icon, color = 'var(--accent)' }) {
  return (
    <div className="card stat-card">
      <div className="flex items-center gap-4">
        {Icon && (
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: `linear-gradient(135deg, ${color}22, ${color}11)` }}
          >
            <Icon className="w-7 h-7" style={{ color }} />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-secondary)]">{title}</p>
          <p className="text-3xl font-bold mt-0.5" style={{ color }}>{value}</p>
          {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
        </div>
      </div>
    </div>
  )
}
