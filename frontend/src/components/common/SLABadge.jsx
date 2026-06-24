export default function SLABadge({ status, className = "" }) {
  const colors = {
    active: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    breached: "bg-red-50 text-red-700 border-red-200",
    escalated: "bg-orange-50 text-orange-700 border-orange-200"
  }
  if (!status) return null
  const cls = colors[status?.toLowerCase()] || "bg-slate-50 text-slate-600 border-slate-200"
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cls} ${className}`}>
      {status}
    </span>
  )
}
