import React from "react";

export default function TicketActionButtons({
  ticket,
  isSubmitting,
  onAction, // function: (type) => void
}) {
  const statusId = Number(ticket.statusid || ticket.status);
  const statusStart = Number(ticket.progessstart);

  // Map status to actions
  let actions = [];
  if ((statusId === 1 || statusId === 2 || statusId === 4 || statusId === 6) && statusStart === 0) actions = ["start"];
  else if ((statusId === 1 || statusId === 2 || statusId === 4 || statusId === 6) && statusStart === 1) actions = ["nostart"];
  else if (statusId === 3) actions = ["pause", "done"];
  // status 5,6,7: show nothing

  // Show nothing if no actions
  if (actions.length === 0) return null;

  return (
    <div className="flex gap-2 items-center">
      {actions.includes("nostart") && (
          <span className="text-red-400">You have an inprogess ticket. Please complete it before starting a new one.</span>
      )}
      {actions.includes("start") && (
        <button
          className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
          onClick={() => onAction("start")}
          type="button"
          disabled={isSubmitting}
        >
          Start
        </button>
      )}
      {actions.includes("pause") && (
        <button
          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
          onClick={() => onAction("pause")}
          type="button"
          disabled={isSubmitting}
        >
          Pause
        </button>
      )}
      {actions.includes("done") && (
        <button
          className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
          onClick={() => onAction("done")}
          type="button"
          disabled={isSubmitting}
        >
          Done
        </button>
      )}
      {actions.includes("reject") && (
        <button
          className="bg-[#e11d48] text-white px-3 py-1 rounded hover:bg-red-600"
          onClick={() => onAction("reject")}
          type="button"
          disabled={isSubmitting}
        >
          Reject
        </button>
      )}
    </div>
  );
}
