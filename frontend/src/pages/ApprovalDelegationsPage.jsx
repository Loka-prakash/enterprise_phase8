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

export default function ApprovalDelegationsPage() {
  const user = JSON.parse(localStorage.getItem("user"))

  const [delegations, setDelegations] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  const [delegatee, setDelegatee] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [reason, setReason] = useState("")
  const [activeTab, setActiveTab] = useState("my")
  const [users, setUsers] = useState([])
  const [cancelTarget, setCancelTarget] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => { fetchMyDelegations(); fetchUsers() }, [])

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/employees")
      setUsers(response.data.items || response.data)
    } catch (error) { console.error(error); setError("Failed to load users") }
  }

  const fetchMyDelegations = async () => {
    try {
      const response = await api.get("/approval-delegations/me")
      setDelegations(response.data)
    } catch (error) { console.error(error); setError("Failed to load delegations")
    } finally { setLoading(false) }
  }

  const fetchActiveDelegations = async () => {
    try {
      const response = await api.get("/approval-delegations/active")
      setDelegations(response.data)
    } catch (error) { console.error(error); setError("Failed to load active delegations") }
  }

  const fetchByTab = (tab) => {
    setActiveTab(tab)
    if (tab === "my") fetchMyDelegations()
    else fetchActiveDelegations()
  }

  const validateForm = () => {
    const errors = {}
    if (!delegatee) errors.delegatee = "Delegatee user is required"
    if (!startDate) errors.startDate = "Start date is required"
    if (!endDate) errors.endDate = "End date is required"
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) errors.endDate = "End date must be after start date"
    if (!reason.trim()) errors.reason = "Reason is required"
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleCreate = async () => {
    setError("")
    if (!validateForm()) return
    try {
      await api.post("/approval-delegations",
        {
          delegatee_id: Number(delegatee),
          start_date: startDate,
          end_date: endDate,
          reason
        }
      )
      setShowModal(false)
      setDelegatee("")
      setStartDate("")
      setEndDate("")
      setReason("")
      setFormErrors({})
      fetchByTab(activeTab)
    } catch (error) {
      console.error(error)
      setError(error.response?.data?.detail || "Failed to create delegation")
    }
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    try {
      await api.put(`/approval-delegations/${cancelTarget.id}/cancel`, {})
      setCancelTarget(null)
      fetchByTab(activeTab)
    } catch (error) { console.error(error); setError("Failed to cancel delegation") }
  }



  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="Approval Delegations"
          subtitle="Manage approval delegation assignments"
          icon={<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          action={
            <button onClick={() => setShowModal(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Create Delegation
            </button>
          }
        />
        <ErrorMessage message={error} />
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-5">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => fetchByTab("my")}
              className={`px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === "my"
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >My Delegations</button>
            <button
              onClick={() => fetchByTab("active")}
              className={`px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === "active"
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >Active Delegations</button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading delegations..." />
        ) : (
          <DataTable>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Delegator</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Delegatee</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Start Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">End Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Reason</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {delegations.length > 0 ? (
                delegations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-700">{item.delegator_name || `#${item.delegator_id}`}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{item.delegatee_name || `#${item.delegatee_id}`}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.start_date}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.end_date}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 max-w-[200px] truncate">{item.reason}</td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.status === "active" && (
                        <button
                          onClick={() => setCancelTarget(item)}
                          className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                        >Cancel</button>
                      )}
                      {item.status !== "active" && (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <EmptyState message="No Delegations Found" colSpan={7} />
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Create Delegation</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Delegatee</label>
                <UserSelectDropdown
                  users={users}
                  value={delegatee}
                  onChange={(e) => { setDelegatee(e.target.value); setFormErrors({ ...formErrors, delegatee: "" }) }}
                  placeholder="Select user..."
                  error={formErrors.delegatee}
                  showId
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setFormErrors({ ...formErrors, startDate: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.startDate ? "border-red-300" : "border-slate-200"}`}
                />
                {formErrors.startDate && <p className="text-xs text-red-500 mt-1">{formErrors.startDate}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setFormErrors({ ...formErrors, endDate: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.endDate ? "border-red-300" : "border-slate-200"}`}
                />
                {formErrors.endDate && <p className="text-xs text-red-500 mt-1">{formErrors.endDate}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                <textarea
                  placeholder="Reason for delegation"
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
                >Create Delegation</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel Delegation"
        message={`Are you sure you want to cancel this delegation? The delegatee will no longer have approval authority.${cancelTarget?.delegatee_name ? ` Delegatee: ${cancelTarget.delegatee_name}` : ""}`}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
        confirmText="Yes, Cancel"
        cancelText="No, Keep It"
        variant="danger"
        icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>}
      />
    </div>
  )
}
