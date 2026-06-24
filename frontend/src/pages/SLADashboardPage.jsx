import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import LoadingSpinner from "../components/common/LoadingSpinner"
import EmptyState from "../components/common/EmptyState"
import DataTable from "../components/common/DataTable"
import FilterBar from "../components/common/FilterBar"
import DateRangeFilter from "../components/common/DateRangeFilter"
import SLABadge from "../components/common/SLABadge"
import ErrorMessage from "../components/common/ErrorMessage"

export default function SLADashboardPage() {

  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [moduleFilter, setModuleFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [error, setError] = useState("")

  const storedUser = localStorage.getItem("user")
  const user = storedUser ? JSON.parse(storedUser) : null

  const [summary, setSummary] = useState({
    active: 0, breached: 0, completed: 0, escalated: 0
  })

  const fetchData = async () => {
    setError("")
    try {
      const [activeRes, breachedRes, completedRes, summaryRes, overdueRes] = await Promise.all([
        api.get("/sla-tracking/active"),
        api.get("/sla-tracking/breached"),
        api.get("/sla-tracking/completed"),
        api.get("/sla-tracking/summary"),
        api.get("/sla-tracking/overdue")
      ])
      const allRecords = [...activeRes.data, ...breachedRes.data, ...completedRes.data, ...overdueRes.data]
      const seen = new Set()
      const deduped = allRecords.filter((r) => {
        if (seen.has(r.id)) return false
        seen.add(r.id)
        return true
      })
      setRecords(deduped)
      setSummary(summaryRes.data)
    } catch (error) {
      console.error(error)
      setError("Failed to load SLA dashboard data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const fetchDateRange = async () => {
    if (!fromDate || !toDate) return
    setError("")
    try {
      setLoading(true)
      const res = await api.get("/sla-tracking/date-range", {
        params: { from_date: fromDate, to_date: toDate }
      })
      setRecords(res.data)
    } catch (error) {
      console.error(error)
      setError("Failed to filter by date range")
    } finally {
      setLoading(false)
    }
  }

  const moduleCounts = records.reduce((acc, r) => {
    acc[r.module_name] = (acc[r.module_name] || 0) + 1
    return acc
  }, {})

  const filteredRecords = records.filter((record) => {
    const moduleMatch = moduleFilter === "" || record.module_name === moduleFilter
    const statusMatch = statusFilter === "" || record.status === statusFilter
    return moduleMatch && statusMatch
  })

  const summaryCards = [
    {
      label: "Active SLA",
      value: summary.active,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-100"
    },
    {
      label: "Breached SLA",
      value: summary.breached,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
      color: "text-red-700", bg: "bg-red-50", border: "border-red-100"
    },
    {
      label: "Completed SLA",
      value: summary.completed,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-100"
    },
    {
      label: "Escalated SLA",
      value: summary.escalated,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-100"
    }
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        <PageHeader
          title="SLA Dashboard"
          subtitle="Monitor SLA compliance and track deadlines"
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />

        <ErrorMessage message={error} />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
          {summaryCards.map((card) => (
            <div key={card.label} className={`bg-white rounded-xl border ${card.border} shadow-sm p-5 hover:shadow-md transition-shadow`}>
              <div className="flex items-center justify-between">
                <div className={`${card.bg} ${card.color} rounded-lg p-3`}>{card.icon}</div>
                <span className={`text-3xl font-bold ${card.color}`}>{card.value}</span>
              </div>
              <p className="mt-3 text-sm font-medium text-slate-500">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Module-wise SLA Count</h3>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-sm text-slate-600">Task</span>
                <span className="text-lg font-bold text-slate-900">{moduleCounts.task || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500" />
                <span className="text-sm text-slate-600">Approval</span>
                <span className="text-lg font-bold text-slate-900">{moduleCounts.approval || 0}</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Date Range Filter</h3>
            <DateRangeFilter startDate={fromDate} endDate={toDate} setStartDate={setFromDate} setEndDate={setToDate} onFilter={fetchDateRange} label="—" />
          </div>
        </div>

        <FilterBar>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 outline-none">
              <option value="">All Modules</option>
              <option value="task">Task</option>
              <option value="approval">Approval</option>
            </select>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 outline-none">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="breached">Breached</option>
            <option value="completed">Completed</option>
            <option value="escalated">Escalated</option>
          </select>
        </FilterBar>

        {loading ? (
          <LoadingSpinner message="Loading SLA records..." />
        ) : (
          <DataTable>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Module</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Record ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Start Time</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Due Time</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Breach Reason</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <EmptyState message="No SLA Records Found" colSpan={8} />
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-700 capitalize">{record.module_name}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{record.record_id}</td>
                    <td className="px-4 py-3">
                      <SLABadge status={record.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{new Date(record.start_time).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{new Date(record.due_time).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{record.completed_time ? new Date(record.completed_time).toLocaleString() : "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{record.breach_reason || "—"}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </DataTable>
        )}

      </div>

      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-lg p-6 mx-4">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-slate-900">SLA Record Details</h2>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Tracking ID</span>
                <span className="text-sm font-medium text-slate-900">#{selectedRecord.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Module</span>
                <span className="text-sm font-medium text-slate-900 capitalize">{selectedRecord.module_name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Record ID</span>
                <span className="text-sm font-medium text-slate-900">{selectedRecord.record_id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">SLA Rule ID</span>
                <span className="text-sm font-medium text-slate-900">{selectedRecord.sla_rule_id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Status</span>
                <SLABadge status={selectedRecord.status} />
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Start Time</span>
                <span className="text-sm font-medium text-slate-900">{new Date(selectedRecord.start_time).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Due Time</span>
                <span className="text-sm font-medium text-slate-900">{new Date(selectedRecord.due_time).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Completed Time</span>
                <span className="text-sm font-medium text-slate-900">{selectedRecord.completed_time ? new Date(selectedRecord.completed_time).toLocaleString() : "—"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Breach Reason</span>
                <span className="text-sm font-medium text-slate-900">{selectedRecord.breach_reason || "—"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">Created At</span>
                <span className="text-sm font-medium text-slate-900">{new Date(selectedRecord.created_at).toLocaleString()}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-sm text-slate-500">Updated At</span>
                <span className="text-sm font-medium text-slate-900">{new Date(selectedRecord.updated_at).toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedRecord(null)}
                className="border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
