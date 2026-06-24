import { useEffect, useState } from "react"
import api from "../api/axios"

export default function AiSummaryPanel() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchSummary = async () => {
    try {
      const response = await api.get("/dashboard/ai-summary")
      setSummary(response.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSummary() }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading insights...
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 text-sm text-slate-400">
        AI summary is currently unavailable.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-purple-50 text-purple-600 rounded-lg p-2.5">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">AI Workflow Summary</h2>
          <p className="text-sm text-slate-500">Dynamic insights based on current workflow data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Pending Tasks</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{summary.pending_tasks}</p>
        </div>
        <div className="bg-rose-50 rounded-lg border border-rose-100 p-4">
          <p className="text-xs font-medium text-rose-600 uppercase tracking-wider">High Priority</p>
          <p className="text-2xl font-bold text-rose-900 mt-1">{summary.high_priority_tasks}</p>
        </div>
        <div className="bg-amber-50 rounded-lg border border-amber-100 p-4">
          <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Delayed Tasks</p>
          <p className="text-2xl font-bold text-amber-900 mt-1">{summary.delayed_tasks}</p>
        </div>
      </div>

      {summary.insights?.length > 0 && (
        <div className="space-y-2 mb-5">
          {summary.insights.map((insight, index) => (
            <div key={index} className="flex items-start gap-2 bg-slate-50 rounded-lg border border-slate-200 px-4 py-3">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
              <p className="text-sm text-slate-700">{insight}</p>
            </div>
          ))}
        </div>
      )}

      {summary.delay_risks?.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            Delay Risk Tasks
          </h3>
          <div className="space-y-2">
            {summary.delay_risks.map((task) => (
              <div key={task.task_id} className="border border-slate-200 rounded-lg px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{task.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Assigned to {task.assigned_to_name || "Unassigned"}</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-2 py-1">
                    Risk {task.risk_score}
                  </span>
                </div>
                {task.reasons?.length > 0 && (
                  <p className="text-xs text-slate-600 mt-2">{task.reasons.join(", ")}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}