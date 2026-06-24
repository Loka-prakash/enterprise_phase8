import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import TaskStatsCards from "../components/TaskStatsCards"
import CreateTaskForm from "../components/CreateTaskForm"
import EditTaskModal from "../components/EditTaskModal"
import KanbanBoard from "../components/KanbanBoard"
import DashboardAnalytics from "../components/DashboardAnalytics"
import RoleDashboardPanel from "../components/RoleDashboardPanel"
import ErrorMessage from "../components/common/ErrorMessage"
import AiSummaryPanel from "../components/AiSummaryPanel"
import SmartAssignmentPanel from "../components/SmartAssignmentPanel"
import NotificationsPanel from "../components/NotificationsPanel"
import ActivityFeedPanel from "../components/ActivityFeedPanel"

export default function DashboardPage() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState(null)
  const [error, setError] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [notificationRefreshKey, setNotificationRefreshKey] = useState(0)
  const [activeSection, setActiveSection] = useState("overview")

  const token = localStorage.getItem("token")
  const storedUser = localStorage.getItem("user")
  const user = storedUser ? JSON.parse(storedUser) : null

  const sections = [
    { id: "overview", label: "Overview", icon: "O" },
    { id: "analytics", label: "Analytics", icon: "A" },
    { id: "kanban", label: "Task Board", icon: "T" },
    { id: "activity", label: "Activity", icon: "F" }
  ]

  const fetchDashboardAnalytics = async () => {
    try {
      const response = await api.get("/dashboard/analytics")
      setAnalytics(response.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchTasks = async () => {
    try {
      const response = await api.get("/tasks/")
      setTasks(response.data.items || response.data)
      fetchDashboardAnalytics()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!token) {
      navigate("/")
      return
    }
    fetchTasks()
  }, [])

  useEffect(() => {
    if (!user?.id) return
    const socket = new WebSocket(`ws://127.0.0.1:8000/ws/${user.id}`)
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.type === "notification") {
          setNotificationRefreshKey((v) => v + 1)
        }
        if (payload.type === "kanban_updated") {
          fetchTasks()
        }
      } catch (error) {
        console.error(error)
      }
    }
    socket.onerror = (error) => console.error(error)
    return () => socket.close()
  }, [user?.id])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/")
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return
    setError("")
    try {
      await api.delete(`/tasks/${taskId}`)
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      fetchDashboardAnalytics()
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || "Delete failed")
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleCreate = () => {
    setEditingTask(null)
    setIsModalOpen(true)
  }

  const handleStatusChange = async (taskId, status) => {
    setError("")
    try {
      await api.patch(`/tasks/${taskId}/status`, { status })
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)))
      fetchDashboardAnalytics()
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || "Status update failed")
    }
  }

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in_progress").length,
    review: tasks.filter((t) => t.status === "review").length,
    done: tasks.filter((t) => t.status === "done").length
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-6 py-5 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Welcome back, {user?.name || "User"} &middot; {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || ""}
              </p>
            </div>
          </div>
          {(user?.role === "admin" || user?.role === "manager") && (
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors duration-200 shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Task
            </button>
          )}
        </div>

        {error && <ErrorMessage message={error} />}

        <div className="flex gap-1 mb-6 bg-white rounded-lg border border-slate-200 shadow-sm p-1 overflow-x-auto">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setActiveSection(section.id)
                const el = document.getElementById(section.id)
                el?.scrollIntoView({ behavior: "smooth", block: "start" })
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                activeSection === section.id
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>

        <div id="overview" className="scroll-mt-20">
          <TaskStatsCards stats={stats} />
        </div>

        <div className="mt-5">
          <RoleDashboardPanel user={user} />
        </div>

        <div id="analytics" className="scroll-mt-20 mt-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Analytics Overview</h2>
                <p className="text-sm text-slate-500">Key metrics and performance indicators</p>
              </div>
            </div>
            <DashboardAnalytics stats={stats} analytics={analytics} />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 mt-5 items-start">
          <div className="space-y-5">
            <AiSummaryPanel />
            <SmartAssignmentPanel user={user} />
          </div>
          <div className="xl:sticky xl:top-20">
            <NotificationsPanel
              id="notifications"
              user={user}
              refreshKey={notificationRefreshKey}
            />
          </div>
        </div>

        <div id="kanban" className="scroll-mt-20 mt-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-amber-50 text-amber-600 rounded-lg p-2.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Task Board</h2>
                <p className="text-sm text-slate-500">Drag and drop tasks across workflow stages</p>
              </div>
            </div>
            {loading ? (
              <div className="text-center py-16">
                <div className="inline-flex items-center gap-2 text-slate-400">
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading tasks...
                </div>
              </div>
            ) : (
              <KanbanBoard
                tasks={tasks}
                user={user}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            )}
          </div>
        </div>

        <div id="activity" className="scroll-mt-20">
          <ActivityFeedPanel />
        </div>
      </div>

      {isModalOpen && !editingTask && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 px-4">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-xl border border-slate-200 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Create Task</h2>
                  <p className="text-sm text-slate-500">Add a new workflow task</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <CreateTaskForm
              closeModal={() => setIsModalOpen(false)}
              fetchTasks={() => { fetchTasks(); setIsModalOpen(false) }}
            />
          </div>
        </div>
      )}

      {isModalOpen && editingTask && (
        <EditTaskModal
          task={editingTask}
          closeModal={() => { setIsModalOpen(false); setEditingTask(null) }}
          fetchTasks={() => { fetchTasks(); setIsModalOpen(false); setEditingTask(null) }}
        />
      )}
    </div>
  )
}