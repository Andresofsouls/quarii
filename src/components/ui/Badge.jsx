export default function Badge({ children, color = 'primary', className = '' }) {
  const colors = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge-gray'
  }
  return (
    <span className={`badge ${colors[color]} ${className}`}>
      {children}
    </span>
  )
}
