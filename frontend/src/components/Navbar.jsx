import { Link } from "react-router-dom"

function Navbar({ user, handleLogout }) {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">Enterprise Workflow</h1>
              {user && <p className="text-xs text-slate-500">{user.name} &middot; {user.role}</p>}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1">
            <NavLink to="/dashboard">Dashboard</NavLink>
            {user && <NavLink to="/approvals">Approvals</NavLink>}
            {user?.role === "admin" && <NavLink to="/subscription-plans">Subscription</NavLink>}
            {["admin", "manager", "auditor"].includes(user?.role) && <NavLink to="/dashboard/sla">SLA</NavLink>}
            {user?.role === "admin" && <NavLink to="/admin/sla-rules">SLA Rules</NavLink>}
            {["admin", "manager", "auditor"].includes(user?.role) && <NavLink to="/approval-escalations">Escalations</NavLink>}
            {["admin", "manager"].includes(user?.role) && <NavLink to="/approval-delegations">Delegations</NavLink>}
            <NavLink to="/notification-preferences">Preferences</NavLink>
            {["admin", "auditor"].includes(user?.role) && <NavLink to="/audit-logs">Audit</NavLink>}
          </div>

          <button
            onClick={handleLogout}
            className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

function NavLink({ to, children }) {
  return (
    <Link
      to={to}
      className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
    >
      {children}
    </Link>
  )
}

export default Navbar