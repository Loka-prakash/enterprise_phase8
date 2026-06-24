export default function UserSelectDropdown({ users, value, onChange, placeholder = "Select user...", showRole = true, showId = false, className = "", error }) {
  return (
    <div>
      <select
        value={value}
        onChange={onChange}
        className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${error ? "border-red-300" : "border-slate-200"} ${className}`}
      >
        <option value="">{placeholder}</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}{showRole ? ` (${user.role})` : ""}{showId ? ` - #${user.id}` : ""}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}
