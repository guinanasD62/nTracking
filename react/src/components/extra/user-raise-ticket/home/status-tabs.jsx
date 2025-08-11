export default function StatusTabs({
  statuses,
  allTickets,
  activeStatus,
  setActiveStatus,
}) {
  // statusId is always number
  const getTicketsByStatus = (tickets, statusId) =>
    tickets.filter((t) => t.statusid === statusId);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
      {statuses.map((status) => (
        <button
          key={status.id}
          onClick={() => setActiveStatus(status.id)}
          className={`flex flex-col items-center p-4 rounded-xl shadow-md transition-all
            ${
              activeStatus === status.id
                ? "ring-2 ring-red-800 bg-[#e11d48] text-white"
                : "bg-gray-200 text-gray-800 hover:bg-red-100"
            }`}
        >
          <span className="text-xl font-extrabold">
            {getTicketsByStatus(allTickets, status.id).length}
          </span>
          <span className="text-lg font-bold">{status.name}</span>
        </button>
      ))}
    </div>
  );
}
