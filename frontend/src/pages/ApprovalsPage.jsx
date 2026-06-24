import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import StatusBadge from "../components/common/StatusBadge"
import SLABadge from "../components/common/SLABadge"
import ErrorMessage from "../components/common/ErrorMessage"

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState([])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")))
  const [historyModal, setHistoryModal] = useState({ open: false, approvalId: null, records: [] })
  const [historyLoading, setHistoryLoading] = useState(false)
  const [error, setError] = useState("")

  const fetchApprovals = async () => {
    try {
      const response = await api.get("/approvals/")
      setApprovals(response.data.items || response.data)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => { fetchCurrentUser(); fetchApprovals() }, [])

  const fetchCurrentUser = async () => {
    try {
      const response = await api.get("/auth/me")
      localStorage.setItem("user", JSON.stringify(response.data))
      setUser(response.data)
    } catch (error) {
      console.error(error)
    }
  }

  const handleCreateApproval = async (e) => {
    e.preventDefault()
    setError("")
    if (!title.trim()) { setError("Approval title is required"); return }
    try {
      setLoading(true)
      await api.post("/approvals/", { title, description, task_id: null })
      setTitle(""); setDescription("")
      fetchApprovals()
    } catch (error) {
      console.error(error)
      setError(error.response?.data?.detail || "Approval request failed")
    } finally { setLoading(false) }
  }

  const canReviewApproval = (approval) => {
    if (approval.requested_by === user?.id) return false
    if (user?.role === "manager" && approval.current_level === "manager") return true
    if (user?.role === "admin" && approval.current_level === "admin") return true
    return false
  }

  const handleEscalationHistory = async (approvalId) => {
    setError("")
    try {
      setHistoryLoading(true)
      const response = await api.get(`/approvals/${approvalId}/escalation-history`)
      setHistoryModal({ open: true, approvalId, records: response.data })
    } catch (error) {
      console.error(error)
      setError("Failed to load escalation history")
    } finally { setHistoryLoading(false) }
  }

  const handleEscalate = async (approvalId) => {
    if (!window.confirm("Escalate this approval to admin?")) return
    setError("")
    try {
      await api.post(`/approvals/${approvalId}/escalate`, {})
      fetchApprovals()
    } catch (error) {
      console.error(error)
      setError(error.response?.data?.detail || "Escalation failed")
    }
  }

  const handleAction = async (approvalId, status) => {
    setError("")
    try {
      let remarks = status === "approved" ? "Approved" : ""
      if (status === "rejected") {
        remarks = prompt("Enter rejection remarks")
        if (!remarks?.trim()) { alert("Remarks are mandatory for rejection"); return }
      }
      if (status === "hold") {
        remarks = prompt("Enter hold remarks") || "Approval placed on hold"
      }
      await api.patch(`/approvals/${approvalId}/action`, { action: status === "approved" ? "approve" : status === "rejected" ? "reject" : "hold", comment: remarks })
      fetchApprovals()
    } catch (error) {
      console.error(error)
      setError(error.response?.data?.detail || `${status} failed`)
    }
  }

  const myApprovals = approvals.filter((a) => a.requested_by === user?.id)
  const approvalRecords = approvals.filter((a) => a.requested_by !== user?.id)

  const renderApprovalCard = (approval) => (
    <div key={approval.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-lg font-bold text-slate-900">{approval.title}</h3>
            <span className="bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded-md text-xs font-semibold">
              #{approval.id}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-2">{approval.description || "No description"}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <StatusBadge status={approval.status} />
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full text-xs font-semibold">
              Level: {approval.current_level}
            </span>
            {approval.sla_status && (
              <SLABadge status={approval.sla_status} />
            )}
            {approval.sla_due_time && (
              <span className="bg-cyan-50 text-cyan-700 border border-cyan-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                Due: {new Date(approval.sla_due_time).toLocaleString()}
              </span>
            )}
            {approval.is_escalated !== undefined && (
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${approval.is_escalated ? "bg-orange-50 text-orange-700 border-orange-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                Escalated: {approval.is_escalated ? "Yes" : "No"}
              </span>
            )}
            <span className="bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full text-xs font-semibold">
              {approval.task_id ? `Task #${approval.task_id}` : "General"}
            </span>
            <span className="bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full text-xs font-semibold">
              By: #{approval.requested_by}
            </span>
            {approval.current_escalation_to && (
              <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                Escalated To: {approval.current_escalation_to}
              </span>
            )}
          </div>
          {approval.remarks && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mt-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Remarks</p>
              <p className="text-sm text-slate-700">{approval.remarks}</p>
            </div>
          )}
        </div>
        {canReviewApproval(approval) && (
          <div className="flex flex-row lg:flex-col gap-2 shrink-0">
            <button onClick={() => handleEscalationHistory(approval.id)} className="bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              History
            </button>
            <button onClick={() => handleEscalate(approval.id)} className="bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              Escalate
            </button>
            <button onClick={() => handleAction(approval.id, "approved")} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              Approve
            </button>
            <button onClick={() => handleAction(approval.id, "hold")} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              Hold
            </button>
            <button onClick={() => handleAction(approval.id, "rejected")} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              Reject
            </button>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="Approval Center"
          subtitle="Manage requests, approvals, reviews, and workflow decisions"
          icon={<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <ErrorMessage message={error} />
        {user?.role !== "admin" && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Create Approval Request</h2>
                <p className="text-sm text-slate-500">Submit requests for approvals</p>
              </div>
            </div>
            <form onSubmit={handleCreateApproval} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_auto] gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Laptop Request"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 outline-none transition" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Reason for request"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 outline-none transition" />
              </div>
              <button type="submit" disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors">
                {loading ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        )}

        {user?.role !== "admin" && (
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-lg font-bold text-slate-900">My Requests</h2>
              <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                {myApprovals.length}
              </span>
            </div>
            <div className="space-y-4">
              {myApprovals.length > 0 ? myApprovals.map(renderApprovalCard) : (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center text-sm text-slate-400">
                  No requests raised by you
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-bold text-slate-900">Approval Records</h2>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
              {approvalRecords.length}
            </span>
          </div>
          <div className="space-y-4">
            {approvalRecords.length > 0 ? approvalRecords.map(renderApprovalCard) : (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center text-sm text-slate-400">
                No approval records available
              </div>
            )}
          </div>
        </div>
      </div>

      {historyModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-xl rounded-xl shadow-lg p-6 mx-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Escalation History</h2>
                  <p className="text-xs text-slate-500">Approval #{historyModal.approvalId}</p>
                </div>
              </div>
              <button
                onClick={() => setHistoryModal({ open: false, approvalId: null, records: [] })}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              {historyLoading ? (
                <div className="text-center py-8 text-sm text-slate-400">Loading...</div>
              ) : historyModal.records.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase">Level</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase">From</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase">To</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase">Reason</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase">Status</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyModal.records.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 text-sm text-slate-700">{rec.escalation_level}</td>
                        <td className="px-3 py-2 text-sm text-slate-700">{rec.escalated_from}</td>
                        <td className="px-3 py-2 text-sm text-slate-700">{rec.escalated_to}</td>
                        <td className="px-3 py-2 text-sm text-slate-600">{rec.reason}</td>
                        <td className="px-3 py-2">
                          <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                            {rec.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-600">{new Date(rec.escalated_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12 text-sm text-slate-400">No escalation history found</div>
              )}
            </div>
            <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
              <button
                onClick={() => setHistoryModal({ open: false, approvalId: null, records: [] })}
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
