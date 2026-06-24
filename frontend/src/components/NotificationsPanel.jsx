import { useEffect, useState } from "react"
import api from "../api/axios"

export default function NotificationsPanel({ id, user, refreshKey }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const subtitle = user?.role === "admin"
    ? "Recent system workflow updates"
    : user?.role === "manager"
      ? "Recent team workflow updates"
      : "Recent updates assigned to you"

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications/")
      setNotifications(response.data.items || response.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNotifications() }, [refreshKey])

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(
        `/notifications/${notificationId}/read`,
        {}
      )
      fetchNotifications()
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div id={id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 scroll-mt-20">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-blue-600 rounded-lg p-2.5">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Notifications</h2>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <span className="bg-blue-50 text-blue-700 border border-blue-100 rounded-full px-2.5 py-1 text-xs font-semibold shrink-0">
            {unreadCount} new
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-slate-400 text-sm py-4">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {notifications.slice(0, 6).map((notification) => (
            <div
              key={notification.id}
              className={`rounded-lg border px-4 py-3 ${
                notification.is_read
                  ? "bg-white border-slate-200"
                  : "bg-blue-50 border-blue-200"
              }`}
            >
              <p className={`text-sm leading-5 ${notification.is_read ? "text-slate-600" : "text-slate-900 font-medium"}`}>
                {notification.message}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-slate-400">
                  {notification.is_read ? "Read" : "Unread"}
                </span>
                {!notification.is_read && (
                  <button
                    onClick={() => markAsRead(notification.id)}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-slate-400 py-4">No notifications yet.</div>
      )}
    </div>
  )
}