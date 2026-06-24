import { useEffect, useState } from "react"
import api from "../api/axios"

export default function SmartAssignmentPanel({ user }) {
  const [assignment, setAssignment] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchAssignment = async () => {
    if (user?.role !== "admin" && user?.role !== "manager") {
      setLoading(false)
      return
    }
    try {
      const response = await api.get("/dashboard/smart-assignment")
      setAssignment(response.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAssignment() }, [user?.role])

  if (user?.role !== "admin" && user?.role !== "manager") return null

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </div>
      </div>
    )
  }

  if (!assignment?.recommendation) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 text-sm text-slate-400">
        Smart assignment is currently unavailable.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-emerald-50 text-emerald-600 rounded-lg p-2.5">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Smart Assignment</h2>
          <p className="text-sm text-slate-500">Recommended assignee based on workload and history</p>
        </div>
      </div>

      <div className="bg-emerald-50 rounded-lg border border-emerald-100 p-4 mb-4">
        <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Recommended</p>
        <p className="text-xl font-bold text-emerald-950 mt-1">{assignment.recommendation.name}</p>
        <p className="text-sm text-emerald-800 mt-1.5">{assignment.recommendation.reason}</p>
      </div>

      {assignment.candidates?.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Candidates</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {assignment.candidates.map((candidate) => (
              <div key={candidate.user_id} className="border border-slate-200 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{candidate.name}</p>
                    <p className="text-xs text-slate-500">{candidate.email}</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-slate-600 bg-slate-100 rounded-md px-2 py-1">
                    {candidate.score}
                  </span>
                </div>
                <div className="flex gap-4 mt-3 text-center">
                  <div>
                    <p className="text-base font-bold text-slate-900">{candidate.active_tasks}</p>
                    <p className="text-xs text-slate-500">Active</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-rose-600">{candidate.high_priority_tasks}</p>
                    <p className="text-xs text-slate-500">High</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-amber-600">{candidate.overdue_tasks}</p>
                    <p className="text-xs text-slate-500">Overdue</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}