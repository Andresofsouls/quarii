export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-[var(--text-primary)]">{label}</label>}
      <input
        className={`w-full px-4 py-3 rounded-xl text-sm transition-all ${error ? 'border-red-500 focus:ring-red-500/20' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
