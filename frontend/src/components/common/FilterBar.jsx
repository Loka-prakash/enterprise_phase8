export default function FilterBar({ children }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 mb-5 flex gap-3 flex-wrap items-center">
      {children}
    </div>
  )
}
