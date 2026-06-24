export default function EmptyState({ message = "No data found", colSpan = 7 }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-slate-400">{message}</td>
    </tr>
  )
}
