import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import LoadingSpinner from "../components/common/LoadingSpinner"
import DataTable from "../components/common/DataTable"
import EmptyState from "../components/common/EmptyState"
import StatusBadge from "../components/common/StatusBadge"
import ConfirmModal from "../components/common/ConfirmModal"
import UserSelectDropdown from "../components/common/UserSelectDropdown"
import ErrorMessage from "../components/common/ErrorMessage"

export default function ApprovalEscalationsPage() {
  const user = JSON.parse(localStorage.getItem("user"))

  const [escalations, setEscalations] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  const [approvalId, setApprovalId] = useState("")
  const [escalatedTo, setEscalatedTo] = useState("")
  const [reason, setReason] = useState("")
  const [historyData, setHistoryData] = useState(null)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const [users, setUsers] = useState([])
  const [confirmAction, setConfirmAction] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => { fetchEscalations(); fetchUsers() }, [])

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/employees")
      setUsers(response.data.items || response.data)
    } catch (error) { console.error(error); setError("Failed to load users") }
  }

  const fetchEscalations = async () => {
    try {
      const response = await api.get("/approval-escalations")
      setEscalations(response.data)
    } catch (error) { console.error(error); setError("Failed to load escalations")
    } finally { setLoading(false) }
  }

  const fetchPending = async () => {
    try {
      const response = await api.get("/approval-escalations/pending")
      setEscalations(response.data)
    } catch (error) { console.error(error); setError("Failed to load pending escalations") }
  }

  const fetchByTab = (tab) => {
    setActiveTab(tab)
    if (tab === "all") fetchEscalations()
    else fetchPending()
  }

  const handleResolve = async (id) => {
    try {
      await api.put(`/approval-escalations/${id}/resolve`, {})
      setConfirmAction(null)
      fetchByTab(activeTab)
    } catch (error) { console.error(error); setError("Failed to resolve escalation") }
  }

  const handleCancel = async (id) => {
    try {
      await api.put(`/approval-escalations/${id}/cancel`, {})
      setConfirmAction(null)
      fetchByTab(activeTab)
    } catch (error) { console.error(error); setError("Failed to cancel escalation") }
  }

  const handleHistory = async (approvalId) => {
    try {
      const response = await api.get(`/approval-escalations/approval/${approvalId}`)
      setHistoryData(response.data)
      setShowHistoryModal(true)
    } catch (error) { console.error(error); setError("Failed to load history") }
  }

  const validateForm = () => {
    const errors = {}
    if (!approvalId) errors.approvalId = "Approval ID is required"
    if (!escalatedTo) errors.escalatedTo = "Escalated To is required"
    if (!reason.trim()) errors.reason = "Reason is required"
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleCreate = async () => {
    setError("")
    if (!validateForm()) return
    try {
      await api.post("/approval-escalations", { approval_id: Number(approvalId), escalated_to: Number(escalatedTo), reason })
      setShowModal(false)
      setApprovalId("")
      setEscalatedTo("")
      setReason("")
      setFormErrors({})
      fetchByTab(activeTab)
    } catch (error) {
      console.error(error)
      setError(error.response?.data?.detail || "Failed to create escalation")
    }
  }



  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="Approval Escalations"
          subtitle="Manage and track approval escalation requests"
          icon={<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
          action={
            <button onClick={() => setShowModal(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              New Escalation
            </button>
          }
        />
        <ErrorMessage message={error} />
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-5">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => fetchByTab("all")}
              className={`px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === "all"
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              All Escalations
            </button>
            <button
              onClick={() => fetchByTab("pending")}
              className={`px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === "pending"
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Pending
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading escalations..." />
        ) : (
          <DataTable>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Escalation ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Approval ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Escalated From</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Escalated To</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Reason</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Level</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Escalated At</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {escalations.length > 0 ? (
                escalations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-500">#{item.id}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">#{item.approval_id}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{item.escalated_from_name || item.escalated_from}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{item.escalated_to_name || item.escalated_to}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 max-w-[180px] truncate">{item.reason || "—"}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                        L{item.level}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.escalated_at}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleHistory(item.approval_id)}
                          className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                        >
                          History
                        </button>
                        {item.status === "pending" && (
                          <>
                            <button
                              onClick={() => setConfirmAction({ type: "resolve", id: item.id })}
                              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                            >
                              Resolve
                            </button>
                            <button
                              onClick={() => setConfirmAction({ type: "cancel", id: item.id })}
                              className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <EmptyState message="No escalations found" colSpan={9} />
              )}
            </tbody>
          </DataTable>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6 mx-4">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Escalate Approval</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Approval ID</label>
                <input
                  type="number"
                  placeholder="e.g. 1"
                  value={approvalId}
                  onChange={(e) => { setApprovalId(e.target.value); setFormErrors({ ...formErrors, approvalId: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.approvalId ? "border-red-300" : "border-slate-200"}`}
                />
                {formErrors.approvalId && <p className="text-xs text-red-500 mt-1">{formErrors.approvalId}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Escalated To</label>
                <UserSelectDropdown
                  users={users}
                  value={escalatedTo}
                  onChange={(e) => { setEscalatedTo(e.target.value); setFormErrors({ ...formErrors, escalatedTo: "" }) }}
                  placeholder="Select user..."
                  error={formErrors.escalatedTo}
                  showId
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                <textarea
                  placeholder="Reason for escalation"
                  value={reason}
                  onChange={(e) => { setReason(e.target.value); setFormErrors({ ...formErrors, reason: "" }) }}
                  rows={3}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.reason ? "border-red-300" : "border-slate-200"}`}
                />
                {formErrors.reason && <p className="text-xs text-red-500 mt-1">{formErrors.reason}</p>}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                >Cancel</button>
                <button
                  onClick={handleCreate}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
                >Create Escalation</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!confirmAction}
        title={confirmAction?.type === "resolve" ? "Resolve Escalation" : "Cancel Escalation"}
        message={`Are you sure you want to ${confirmAction?.type} escalation #${confirmAction?.id}? This action cannot be undone.`}
        onConfirm={() => confirmAction?.type === "resolve" ? handleResolve(confirmAction.id) : handleCancel(confirmAction.id)}
        onClose={() => setConfirmAction(null)}
        confirmText={`Confirm ${confirmAction?.type === "resolve" ? "Resolve" : "Cancel"}`}
        variant={confirmAction?.type === "resolve" ? "success" : "danger"}
        icon={
          confirmAction?.type === "resolve"
            ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        }
      />

      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg p-6 mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Escalation History</h2>
            </div>
            {historyData && historyData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">From</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">To</th>
                      <th className="px-3 py-2 text-center text-xs font-semibold text-slate-500 uppercase">Level</th>
                      <th className="px-3 py-2 text-center text-xs font-semibold text-slate-500 uppercase">Status</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyData.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2 text-slate-500">#{item.id}</td>
                        <td className="px-3 py-2 text-slate-700">{item.escalated_from_name || item.escalated_from}</td>
                        <td className="px-3 py-2 text-slate-700">{item.escalated_to_name || item.escalated_to}</td>
                        <td className="px-3 py-2 text-center">
                          <span className="inline-block text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">L{item.level}</span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-3 py-2 text-slate-600">{item.reason || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-6 text-center">No escalation history found for this approval.</p>
            )}
            <div className="flex justify-end pt-4">
              <button
                onClick={() => { setShowHistoryModal(false); setHistoryData(null) }}
                className="border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
