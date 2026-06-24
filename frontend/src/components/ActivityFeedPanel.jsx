import { useEffect, useState } from "react"
import api from "../api/axios"

export default function ActivityFeedPanel() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchActivities = async () => {
    try {
      const response = await api.get("/activity/?page=1&size=8")
      setActivities(response.data.items || response.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchActivities() }, [])

  const formatDateTime = (value) => {
    if (!value) return ""
    return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mt-5">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-slate-50 text-slate-600 rounded-lg p-2.5">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Activity Feed</h2>
          <p className="text-sm text-slate-500">Recent workflow activity visible to your role</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-slate-400 text-sm py-6">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </div>
      ) : activities.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {activities.map((activity, index) => (
            <div key={`${activity.type}-${activity.created_at}-${index}`} className="py-3 flex items-start gap-3">
              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                activity.type?.includes("create") ? "bg-emerald-500" :
                activity.type?.includes("update") ? "bg-blue-500" :
                activity.type?.includes("delete") ? "bg-rose-500" :
                "bg-slate-400"
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700">{activity.message}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-400 capitalize">
                    {activity.type?.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs text-slate-300">&middot;</span>
                  <span className="text-xs text-slate-400">{formatDateTime(activity.created_at)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-slate-400 py-6">No recent activity found.</div>
      )}
    </div>
  )
}