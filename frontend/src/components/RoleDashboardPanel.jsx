import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api/axios"

export default function RoleDashboardPanel({ user }) {
  const [roleView, setRoleView] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const handleAction = (target) => {
    if (target?.startsWith("/")) {
      navigate(target)
      return
    }
    const el = document.getElementById(target)
    el?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const fetchRoleView = async () => {
    try {
      const response = await api.get("/dashboard/role-view")
      setRoleView(response.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRoleView() }, [user?.id])

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading role panel...
        </div>
      </div>
    )
  }

  if (!roleView) return null

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2.5">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{roleView.title}</h2>
          <p className="text-sm text-slate-500 capitalize">{roleView.role} dashboard overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {roleView.summary?.map((item) => (
          <div key={item.label} className="bg-slate-50 rounded-lg border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{item.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5">{item.value}</p>
          </div>
        ))}
      </div>

      {roleView.actions?.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
          {roleView.actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => handleAction(action.target)}
              className="text-left border border-slate-200 rounded-lg px-4 py-3.5 bg-white hover:bg-slate-50 hover:border-slate-300 transition-colors"
            >
              <span className="block text-sm font-semibold text-slate-900">{action.label}</span>
              <span className="block text-xs text-slate-500 mt-1 leading-5">{action.description}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}