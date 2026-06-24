import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import LoadingSpinner from "../components/common/LoadingSpinner"
import EmptyState from "../components/common/EmptyState"
import DataTable from "../components/common/DataTable"
import FilterBar from "../components/common/FilterBar"
import DateRangeFilter from "../components/common/DateRangeFilter"
import ErrorMessage from "../components/common/ErrorMessage"

export default function AuditLogsPage() {
  const user = JSON.parse(localStorage.getItem("user"))

  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLog, setSelectedLog] = useState(null)
  const [moduleFilter, setModuleFilter] = useState("")
  const [userFilter, setUserFilter] = useState("")
  const [users, setUsers] = useState([])
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [error, setError] = useState("")

  const userMap = Object.fromEntries(users.map((u) => [u.id, u.name || u.email]))

  const fetchLogs = async () => {
    setError("")
    try {
      const response = await api.get("/audit-logs/")
      setLogs(response.data.items || [])
    } catch (error) {
      console.error(error)
      setError("Failed to load audit logs")
    } finally { setLoading(false) }
  }

  const fetchUsers = async () => {
    setError("")
    try {
      const response = await api.get("/users/employees")
      setUsers(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      console.error(error)
      setError("Failed to load users")
    }
  }

  useEffect(() => { fetchLogs(); fetchUsers() }, [])

  const viewDetails = async (id) => {
    setError("")
    try {
      const response = await api.get(`/audit-logs/${id}`)
      setSelectedLog(response.data)
    } catch (error) {
      console.error(error)
      setError("Failed to load audit log details")
    }
  }

  const formatData = (data) => {
    if (!data) return null
    if (typeof data === "string") {
      try { return JSON.parse(data) } catch { return data }
    }
    return data
  }

  const filteredLogs = logs.filter((log) => {
    const moduleMatch = moduleFilter === "" || log.module_name === moduleFilter
    const userName = userMap[log.user_id] || String(log.user_id)
    const userMatch = userFilter === "" || String(log.user_id) === userFilter
    const dateMatch =
      (!startDate || new Date(log.timestamp) >= new Date(startDate)) &&
      (!endDate || new Date(log.timestamp) <= new Date(endDate + "T23:59:59"))
    return moduleMatch && userMatch && dateMatch
  })

  const formatDate = (ts) => {
    if (!ts) return "—"
    return new Date(ts).toLocaleString()
  }

  const DetailRow = ({ label, value }) => (
    <div className="flex items-start gap-4 py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-xs font-semibold text-slate-500 uppercase w-28 shrink-0">{label}</span>
      <span className="text-sm text-slate-800">{value ?? "—"}</span>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="Audit Logs"
          subtitle="View detailed backend activity logs"
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />

        <ErrorMessage message={error} />

        <FilterBar>
          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Users</option>
            {users.map((u) => (
              <option key={u.id} value={String(u.id)}>{u.name || u.email}</option>
            ))}
          </select>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Modules</option>
            <option value="task">Task</option>
            <option value="approval">Approval</option>
            <option value="sla">SLA</option>
            <option value="notification">Notification</option>
          </select>
          <DateRangeFilter startDate={startDate} endDate={endDate} setStartDate={setStartDate} setEndDate={setEndDate} />
        </FilterBar>

        {loading ? (
          <LoadingSpinner message="Loading audit logs..." />
        ) : (
          <DataTable>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Log ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Module</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Action Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Record ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">IP Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Timestamp</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-500">#{log.id}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{userMap[log.user_id] || log.user_id || "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 capitalize">{log.module_name || "—"}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">{log.action}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">{log.record_id ?? "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{log.ip_address || "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{formatDate(log.timestamp)}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => viewDetails(log.id)}
                        className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                      >View Details</button>
                    </td>
                  </tr>
                ))
              ) : (
                <EmptyState message="No audit logs found" colSpan={8} />
              )}
            </tbody>
          </DataTable>
        )}
      </div>

      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-lg p-6 mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Audit Log Details</h2>
            </div>
            <div className="divide-y divide-slate-100">
              <DetailRow label="Log ID" value={`#${selectedLog.id}`} />
              <DetailRow label="User" value={userMap[selectedLog.user_id] || selectedLog.user_id} />
              <DetailRow label="Module" value={selectedLog.module_name} />
              <DetailRow label="Action" value={selectedLog.action} />
              <DetailRow label="Entity" value={selectedLog.entity} />
              <DetailRow label="Record ID" value={selectedLog.record_id} />
              <DetailRow label="IP Address" value={selectedLog.ip_address} />
              <DetailRow label="Timestamp" value={formatDate(selectedLog.timestamp)} />
              {selectedLog.user_agent && <DetailRow label="User Agent" value={selectedLog.user_agent} />}
              {selectedLog.action_type && <DetailRow label="Action Type" value={selectedLog.action_type} />}
            </div>

            {formatData(selectedLog.old_data) != null && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Old Data</p>
                <pre className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 overflow-x-auto max-h-32">
                  {typeof formatData(selectedLog.old_data) === "object"
                    ? JSON.stringify(formatData(selectedLog.old_data), null, 2)
                    : String(formatData(selectedLog.old_data))}
                </pre>
              </div>
            )}

            {formatData(selectedLog.new_data) != null && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">New Data</p>
                <pre className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 overflow-x-auto max-h-32">
                  {typeof formatData(selectedLog.new_data) === "object"
                    ? JSON.stringify(formatData(selectedLog.new_data), null, 2)
                    : String(formatData(selectedLog.new_data))}
                </pre>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setSelectedLog(null)}
                className="border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}