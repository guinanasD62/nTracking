import React, { useEffect, useState, useRef } from "react";
import { PlusCircle } from "lucide-react";
import { DataTable } from "./data-table";
import NewTask from "../user-ticket-action/new_task";
import SideDetailModal from "../user-ticket-action/view_modal";
import axiosClient from "@/lib/axios-client";
import { columns } from "./columns";
import { ToastContainer } from "react-toastify";

export default function TicketMain() {
  const [data, setData] = useState([]);
  const [comments, setComments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const panelRef = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Initialize as true
  const [projects, setProjects] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [priorities, setPriorities] = useState([]);

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const userId = localStorage.getItem("USERID");
      if (!userId) {
        console.error("USERID not found in localStorage.");
        setIsLoading(false);
        return;
      }
      const response = await axiosClient.get(`/tickets/view/${userId}`);
      if (response.data.message === "Success") {
        const validTickets = response.data.data.filter((ticket) => ticket.id);
        setData(validTickets || []); // Ensure we always set an array
        const allComments = response.data.data.flatMap(
          (ticket) => ticket.comments || []
        );
        setComments(allComments);
      } else {
        console.error("Failed to fetch tickets: ", response.data.message);
        setData([]); // Set empty array on failure
      }
    } catch (err) {
      console.error("Error fetching tickets: ", err);
      setData([]); // Set empty array on error
    } finally {
      setIsLoading(false); // Always set loading to false
    }
  };

  const fetchProjects = async () => {
    try {
      const projectResponse = await axiosClient.get("/tickets/getproject");
      if (projectResponse.data.message === "Success") {
        setProjects(projectResponse.data.data || []);
      } else {
        console.error("Failed to fetch projects:", projectResponse.data.message);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const fetchStatuses = async () => {
    try {
      const res = await axiosClient.get("/tickets/getstatus");
      if (res.data.message === "Success") setStatuses(res.data.data || []);
    } catch (e) {
      console.error("Error fetching statuses:", e);
      setStatuses([]);
    }
  };

  const fetchPriorities = async () => {
    try {
      const res = await axiosClient.get("/tickets/getpriority");
      if (res.data.message === "Success") setPriorities(res.data.data || []);
    } catch (e) {
      console.error("Error fetching priorities:", e);
      setPriorities([]);
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      await Promise.all([
        fetchTickets(),
        fetchProjects(),
        fetchStatuses(),
        fetchPriorities()
      ]);
    };
    fetchAllData();
  }, []);

  // For child to call after comment add
  const handleCommentAdded = () => {
    fetchTickets();
  };

  const handleUpdate = (updatedItem) => {
    setData((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const handleCreate = (newItem) => {
    setData((prev) => [...prev, newItem]);
  };

  const tableColumns = React.useMemo(() => {
    return columns().map((col) => {
      if (col.accessorKey === "work_item") {
        return {
          ...col,
          cell: (info) => (
            <button
              className="text-blue-600 hover:underline"
              onClick={() => setSelectedId(info.row.original.id)}
            >
              {info.getValue()}
            </button>
          ),
        };
      }
      return col;
    });
  }, []);

  const selectedItem = data.find((d) => d.id === selectedId);
  // console.log("selectedItem-=", selectedItem);
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setSelectedId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [panelRef]);

  return (
    <>
      <ToastContainer position="top-right" />
      <div className="relative flex">
        <button
          className="flex items-center gap-2 absolute right-0 rounded-md px-4 py-2 top-2 text-xs bg-[#e11d48] text-white shadow-md hover:bg-[#e11] hover:shadow-xl transition-shadow duration-200"
          onClick={() => setShowModal(true)}
        >
          <PlusCircle size={20} />
          Create Ticket
        </button>

        <p className="text-2xl font-bold text-gray-800 mt-4">Raised Tickets</p>
      </div>
      <div className="relative h-screen flex">
        <div className="h-full w-full overflow-auto">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <svg
                className=" animate-spin h-10 w-10 text-[#e11d48]"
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
                Loading...
              </span>
            </div>
          ) : (
            <DataTable
              columns={tableColumns}
              data={data}
              isLoading={isLoading}
              onRowSelect={setSelectedId}
            />
          )}
        </div>
      </div>

      {selectedItem && (
        <div
          ref={panelRef}
          className="absolute inset-y-0 right-0 w-150 bg-white border-l shadow-2xl hover:shadow-xl transition-all duration-200 z-50"
        >
          <SideDetailModal
            item={selectedItem}
            comments={comments.filter(
              (comment) => comment.ticket_id === selectedItem.id
            )}
            onClose={() => setSelectedId(null)}
            onCommentAdded={handleCommentAdded}
            onUpdate={handleUpdate}
          />
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-gray-50 rounded-md p-4 w-1/3 shadow-2xl relative">
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-black"
              onClick={() => setShowModal(false)}
            >
              &times;
            </button>
            <NewTask
              onCreate={handleCreate}
              onClose={() => setShowModal(false)}
              projects={projects}
            />
          </div>
        </div>
      )}
    </>
  );
}
