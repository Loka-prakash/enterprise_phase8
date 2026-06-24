import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import LoadingSpinner from "../components/common/LoadingSpinner"
import ErrorMessage from "../components/common/ErrorMessage"
import ToggleSwitch from "../components/common/ToggleSwitch"

export default function NotificationPreferencesPage() {
  const user = JSON.parse(localStorage.getItem("user"))

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [preferences, setPreferences] = useState({
    in_app_enabled: true,
    email_enabled: true,
    task_notifications: true,
    approval_notifications: true,
    escalation_notifications: true,
    document_notifications: true
  })

  const fetchPreferences = async () => {
    try {
      const response = await api.get("/notification-preferences/me")
      setPreferences(response.data)
    } catch (error) { console.error(error)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchPreferences() }, [])

  const handleChange = (e) => {
    const { name, checked } = e.target
    setPreferences({ ...preferences, [name]: checked })
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      setMessage({ type: "", text: "" })
      await api.put("/notification-preferences/me", preferences)
      setMessage({ type: "success", text: "Preferences updated successfully" })
    } catch (error) {
      console.error(error)
      setMessage({ type: "error", text: error.response?.data?.detail || "Failed to save preferences" })
    } finally { setSaving(false) }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
        <LoadingSpinner message="Loading preferences..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={() => { localStorage.clear(); window.location.href = "/" }} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="Notification Preferences"
          subtitle="Control which notifications you receive"
          icon={<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>}
        />

        <ErrorMessage message={message.text} type={message.type} />

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">General</h2>
          </div>
          <div className="px-6 divide-y divide-slate-100">
            <ToggleSwitch
              checked={preferences.in_app_enabled}
              onChange={handleChange}
              name="in_app_enabled"
              label="In-App Notifications"
              description="Receive notifications within the application"
            />
            <ToggleSwitch
              checked={preferences.email_enabled}
              onChange={handleChange}
              name="email_enabled"
              label="Email Notifications"
              description="Receive notifications via email"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-5">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Notification Types</h2>
          </div>
          <div className="px-6 divide-y divide-slate-100">
            <ToggleSwitch
              checked={preferences.task_notifications}
              onChange={handleChange}
              name="task_notifications"
              label="Task Notifications"
              description="Task assignments, updates, and due dates"
            />
            <ToggleSwitch
              checked={preferences.approval_notifications}
              onChange={handleChange}
              name="approval_notifications"
              label="Approval Notifications"
              description="Approval requests and status changes"
            />
            <ToggleSwitch
              checked={preferences.escalation_notifications}
              onChange={handleChange}
              name="escalation_notifications"
              label="Escalation Notifications"
              description="Escalation alerts and updates"
            />
            <ToggleSwitch
              checked={preferences.document_notifications}
              onChange={handleChange}
              name="document_notifications"
              label="Document Notifications"
              description="Document sharing and updates"
            />
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
          >
            {saving && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </div>
      </div>
    </div>
  )
}