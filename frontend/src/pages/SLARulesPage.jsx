import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import LoadingSpinner from "../components/common/LoadingSpinner"
import EmptyState from "../components/common/EmptyState"
import ErrorMessage from "../components/common/ErrorMessage"
import DataTable from "../components/common/DataTable"
import FilterBar from "../components/common/FilterBar"
import ConfirmModal from "../components/common/ConfirmModal"

export default function SLARulesPage() {
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(true)
  const [moduleFilter, setModuleFilter] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null })
  const [editingRule, setEditingRule] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    module_name: "task",
    priority: "low",
    allowed_hours: "",
    escalation_enabled: true,
    escalation_after_hours: "",
    is_active: true
  })

  const user = JSON.parse(localStorage.getItem("user"))

  const fetchRules = async () => {
    setError("")
    try {
      const response = await api.get("/sla-rules")
      setRules(response.data)
    } catch (error) {
      console.error(error)
      setError("Failed to load SLA rules")
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchRules() }, [])

  const handleDelete = (id) => {
    setDeleteConfirm({ open: true, id })
  }

  const confirmDelete = async () => {
    setError("")
    try {
      await api.delete(`/sla-rules/${deleteConfirm.id}`)
      fetchRules()
    } catch (error) {
      console.error(error)
      setError("Failed to delete SLA rule")
    }
    setDeleteConfirm({ open: false, id: null })
  }

  const validateForm = () => {
    const errors = {}
    if (!formData.module_name) errors.module_name = "Module name must be selected"
    if (!formData.priority) errors.priority = "Priority must be selected"
    if (!formData.allowed_hours || Number(formData.allowed_hours) <= 0) errors.allowed_hours = "Allowed hours must be greater than 0"
    if (!formData.escalation_after_hours || Number(formData.escalation_after_hours) <= 0) errors.escalation_after_hours = "Escalation hours must be greater than 0"
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    if (!validateForm()) return
    try {
      if (editingRule) {
        await api.put(`/sla-rules/${editingRule.id}`, formData)
      } else {
        await api.post("/sla-rules",
          {
            module_name: formData.module_name,
            priority: formData.priority,
            allowed_hours: Number(formData.allowed_hours),
            escalation_enabled: formData.escalation_enabled,
            escalation_after_hours: Number(formData.escalation_after_hours),
            is_active: formData.is_active
          }
        )
      }
      setShowModal(false)
      setEditingRule(null)
      fetchRules()
    } catch (error) {
      console.error(error)
      setError(error.response?.data?.detail || "Save failed")
    }
  }

  const filteredRules = rules.filter((rule) => {
    const moduleMatch = moduleFilter === "" || rule.module_name === moduleFilter
    const priorityMatch = priorityFilter === "" || rule.priority === priorityFilter
    return moduleMatch && priorityMatch
  })

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="SLA Rules"
          subtitle="Manage SLA configurations for tasks and approvals"
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
          action={
            <button
              onClick={() => {
                setEditingRule(null)
                setFormData({
                  module_name: "task",
                  priority: "low",
                  allowed_hours: "",
                  escalation_enabled: true,
                  escalation_after_hours: "",
                  is_active: true
                })
                setShowModal(true)
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Rule
            </button>
          }
        />

        <ErrorMessage message={error} />

        <FilterBar>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Modules</option>
            <option value="task">Task</option>
            <option value="approval">Approval</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </FilterBar>

        {loading ? (
          <LoadingSpinner message="Loading SLA rules..." />
        ) : (
          <DataTable>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Rule ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Module</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Priority</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Allowed Hours</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Escalation</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Escalation After</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRules.length > 0 ? (
                filteredRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-500">#{rule.id}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 capitalize">{rule.module_name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${
                        rule.priority === "high" ? "bg-red-100 text-red-700" :
                        rule.priority === "medium" ? "bg-amber-100 text-amber-700" :
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {rule.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700 text-center font-medium">{rule.allowed_hours}h</td>
                    <td className="px-4 py-3 text-center">
                      {rule.escalation_enabled ? (
                        <svg className="w-5 h-5 text-emerald-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-slate-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700 text-center font-medium">{rule.escalation_after_hours}h</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${
                        rule.is_active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {rule.is_active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setEditingRule(rule)
                            setFormData({
                              module_name: rule.module_name,
                              priority: rule.priority,
                              allowed_hours: rule.allowed_hours,
                              escalation_enabled: rule.escalation_enabled,
                              escalation_after_hours: rule.escalation_after_hours,
                              is_active: rule.is_active
                            })
                            setShowModal(true)
                          }}
                          className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(rule.id)}
                          className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors"
                        >
                          Disable
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <EmptyState message="No SLA Rules Found" colSpan={8} />
              )}
            </tbody>
          </DataTable>
        )}
      </div>

      <ConfirmModal
        open={deleteConfirm.open}
        title="Disable SLA Rule"
        message="Are you sure you want to disable this SLA Rule?"
        onConfirm={confirmDelete}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        confirmText="Disable"
        cancelText="Cancel"
      />

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6 mx-4">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingRule ? "Edit SLA Rule" : "Create SLA Rule"}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Module</label>
                <select
                  value={formData.module_name}
                  onChange={(e) => { setFormData({ ...formData, module_name: e.target.value }); setFormErrors({ ...formErrors, module_name: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.module_name ? "border-red-300" : "border-slate-200"}`}
                >
                  <option value="task">Task</option>
                  <option value="approval">Approval</option>
                </select>
                {formErrors.module_name && <p className="text-xs text-red-500 mt-1">{formErrors.module_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => { setFormData({ ...formData, priority: e.target.value }); setFormErrors({ ...formErrors, priority: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.priority ? "border-red-300" : "border-slate-200"}`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                {formErrors.priority && <p className="text-xs text-red-500 mt-1">{formErrors.priority}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Allowed Hours</label>
                <input
                  type="number"
                  placeholder="e.g. 24"
                  value={formData.allowed_hours}
                  onChange={(e) => { setFormData({ ...formData, allowed_hours: e.target.value }); setFormErrors({ ...formErrors, allowed_hours: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.allowed_hours ? "border-red-300" : "border-slate-200"}`}
                />
                {formErrors.allowed_hours && <p className="text-xs text-red-500 mt-1">{formErrors.allowed_hours}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Escalation After Hours</label>
                <input
                  type="number"
                  placeholder="e.g. 48"
                  value={formData.escalation_after_hours}
                  onChange={(e) => { setFormData({ ...formData, escalation_after_hours: e.target.value }); setFormErrors({ ...formErrors, escalation_after_hours: "" }) }}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${formErrors.escalation_after_hours ? "border-red-300" : "border-slate-200"}`}
                />
                {formErrors.escalation_after_hours && <p className="text-xs text-red-500 mt-1">{formErrors.escalation_after_hours}</p>}
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.escalation_enabled}
                  onChange={(e) => setFormData({ ...formData, escalation_enabled: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <span className="text-sm text-slate-700">Escalation Enabled</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <span className="text-sm text-slate-700">Is Active</span>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingRule(null) }}
                  className="border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
                >
                  {editingRule ? "Update Rule" : "Create Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}