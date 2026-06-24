export default function DashboardAnalytics({ stats, analytics }) {

  const pendingTasks = stats.todo + stats.inProgress + stats.review
  const completionRate = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0
  const pendingApprovals = analytics?.approvals?.pending ?? 0

  const metrics = [
    {
      label: "Completion Rate",
      value: `${completionRate}%`,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      color: "text-emerald-700",
      bg: "bg-emerald-50",
      progressColor: "bg-emerald-500"
    },
    {
      label: "Pending Tasks",
      value: pendingTasks,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "text-amber-700",
      bg: "bg-amber-50",
      progressColor: "bg-amber-500"
    },
    {
      label: "Pending Approvals",
      value: pendingApprovals,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "text-indigo-700",
      bg: "bg-indigo-50",
      progressColor: "bg-indigo-500"
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {metrics.map((metric) => (
        <div key={metric.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className={`${metric.bg} ${metric.color} rounded-lg p-2.5`}>
              {metric.icon}
            </div>
            <span className="text-sm font-medium text-slate-500">{metric.label}</span>
          </div>
          <p className={`text-3xl font-bold ${metric.color}`}>{metric.value}</p>
          {metric.label === "Completion Rate" && (
            <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${metric.progressColor} rounded-full transition-all duration-500`}
                style={{ width: `${completionRate}%` }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}