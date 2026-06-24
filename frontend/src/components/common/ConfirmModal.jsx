export default function ConfirmModal({ open, title, message, onConfirm, onClose, confirmText = "Confirm", cancelText = "Cancel", variant = "danger", icon, children }) {
  if (!open) return null
  const confirmColors = {
    danger: "bg-red-600 hover:bg-red-700",
    primary: "bg-indigo-600 hover:bg-indigo-700",
    success: "bg-emerald-600 hover:bg-emerald-700",
    warning: "bg-amber-500 hover:bg-amber-600"
  }
  const iconColors = {
    danger: "bg-red-100 text-red-600",
    primary: "bg-indigo-100 text-indigo-600",
    success: "bg-emerald-100 text-emerald-600",
    warning: "bg-amber-100 text-amber-600"
  }
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-sm rounded-xl shadow-lg p-6 mx-4">
        {(title || icon) && (
          <div className="flex items-center gap-3 mb-4">
            {icon && (
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconColors[variant]}`}>
                {icon}
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            </div>
          </div>
        )}
        {message && <p className="text-sm text-slate-600 mb-5">{message}</p>}
        {children}
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
            {cancelText}
          </button>
          <button onClick={onConfirm} className={`text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${confirmColors[variant]}`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
