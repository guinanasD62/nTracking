import { Eye, Pencil, Trash } from "lucide-react";

export default function TicketsTable({ tickets, loading }) {
  // If the loading state is true, display the spinner
  if (loading) {
    return (
      <div className="flex justify-center items-center my-12">
        <svg
          className="animate-spin h-10 w-10 text-[#e11d48]"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <span className="ml-2 text-[#e11d48] font-semibold text-lg">
          Loading tickets...
        </span>
      </div>
    );
  }

  // If no tickets are available
  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-gray-500 text-center my-8 py-4">
        No tickets available.
      </div>
    );
  }

  // Render the tickets table if data is available
  return (
    <table className="w-full text-left border-t">
      <thead>
        <tr className="border-b">
          <th className="py-2 px-3">Ticket ID</th>
          <th className="py-2 px-3">Subject</th>
          <th className="py-2 px-3">Assignee</th>
          <th className="py-2 px-3">Priority</th>
          <th className="py-2 px-3">Created Date</th>
          <th className="py-2 px-3">Due Date</th>
          <th className="py-2 px-3">Actions</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((t) => (
          <tr key={t.id} className="border-b hover:bg-red-200">
            <td className="px-2 py-1 pl-4 ml-4">{t.id}</td>
            <td className="px-2 py-1">{t.subject}</td>
            <td className="px-2 py-1">{t.assignee}</td>
            <td className="px-2 py-1">{t.priority}</td>
            <td className="px-2 py-1">{t.date}</td>
            <td className="px-2 py-1">{t.dueDate}</td>
            <td className="py-2 px-3 space-x-2 flex">
              <button
                className="text-blue-500 hover:text-blue-700 p-1 rounded transition"
                onClick={() => alert(`Viewing ${t.id}`)}
                title="View"
              >
                <Eye size={18} />
              </button>
              <button
                className="text-yellow-500 hover:text-yellow-700 p-1 rounded transition"
                onClick={() => alert(`Editing ${t.id}`)}
                title="Edit"
              >
                <Pencil size={18} />
              </button>
              <button
                className="text-red-500 hover:text-red-700 p-1 rounded transition"
                onClick={() => alert(`Deleting ${t.id}`)}
                title="Delete"
              >
                <Trash size={18} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
