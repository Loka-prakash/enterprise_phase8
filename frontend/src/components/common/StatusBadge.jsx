const colors = {
  active: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  breached: "bg-red-100 text-red-700",
  escalated: "bg-orange-100 text-orange-700",
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  hold: "bg-slate-50 text-slate-600",
  resolved: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-slate-100 text-slate-600"
}

export default function StatusBadge({ status, className = "" }) {
  if (!status) return null
  const cls = colors[status?.toLowerCase()] || "bg-gray-100 text-gray-700"
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cls} ${className}`}>
      {status}
    </span>
  )
}
