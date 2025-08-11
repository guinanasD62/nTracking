import React, { useState, useEffect, useRef } from "react";
import axiosClient from "@/lib/axios-client";
import { toast } from "react-toastify";
import TicketModal from "./ticket-modal";
import StatusTabs from "./status-tabs";
import { DataTable } from "./selected-ticket-table/data-table";
import { columns } from "./selected-ticket-table/columns";
import SideDetailModal from "./selected-ticket-action/view_modal";

const QuickStartCard = () => {
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [activeStatus, setActiveStatus] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [allTickets, setAllTickets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("USERID");
  const [selectedId, setSelectedId] = useState(null);
  const panelRef = useRef(null);
  const [comments, setComments] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [projectMembers, setProjectMembers] = useState([]);

  // Fetch and normalize all ticket data
  const fetchAll = async () => {
    setLoading(true);
    try {
      // Fetch status, projects, priorities
      const [statusRes, projectRes, priorityRes] = await Promise.all([
        axiosClient.get("/tickets/getstatus"),
        axiosClient.get("/tickets/getproject"),
        axiosClient.get("/tickets/getpriority"),
      ]);
      if (statusRes.data?.message === "Success")
        setStatuses(statusRes.data.data);
      if (projectRes.data?.message === "Success")
        setProjects(projectRes.data.data);
      if (priorityRes.data?.message === "Success")
        setPriorities(priorityRes.data.data);

      // Fetch tickets
      const [openRes, assignedRes] = await Promise.all([
        axiosClient.get(`/tickets/open/${userId}`),
        axiosClient.get(`/tickets/assignee/${userId}`),
      ]);

      // Helper to flatten and normalize tickets/comments
      function normalizeTicketData(arr) {
        const tickets = [];
        const comments = [];
        for (const item of arr) {
          if (item && typeof item === "object") {
            if ("id" in item && "statusid" in item) tickets.push(item);
            if ("comments" in item && Array.isArray(item.comments))
              comments.push(...item.comments);
          }
        }
        return { tickets, comments };
      }

      const { tickets: openTickets, comments: openComments } =
        normalizeTicketData(openRes.data?.data || []);
      const { tickets: assignedTickets, comments: assignedComments } =
        normalizeTicketData(assignedRes.data?.data || []);

      // Merge, avoid duplicates by id
      const mergedMap = new Map();
      [...openTickets, ...assignedTickets].forEach((t) => {
        if (!mergedMap.has(t.id)) mergedMap.set(t.id, t);
      });
      setAllTickets(Array.from(mergedMap.values()));

      // Merge all comments
      setComments([...openComments, ...assignedComments]);
    } catch (e) {
      toast.error("Failed to load data.");
      setAllTickets([]);
      setComments([]);
      setPriorities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line
  }, [userId]);

  // Set default tab (status) after status list loads
  useEffect(() => {
    if (statuses.length && !activeStatus) setActiveStatus(statuses[0].id);
  }, [statuses, activeStatus]);

  // Filter tickets by current active status
  const filteredTickets = allTickets.filter(
    (ticket) => ticket.statusid === activeStatus
  );

  // For selecting the row for the detail panel
  const selectedItem = filteredTickets.find((d) => d.id === selectedId);

  // Close side panel when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setSelectedId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [panelRef]);

  // When a comment is added, reload all data
  const handleCommentAdded = () => {
    fetchAll();
  };

  // When a ticket is updated
  const handleUpdate = (updatedItem) => {
    setAllTickets((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
    // Remove detail panel if ticket moved out of current status tab
    if (updatedItem.statusid !== activeStatus) {
      setSelectedId(null);
    }
  };

  // Fetch project members for assignment dropdown
  const fetchProjectMembers = async (projectId) => {
    const res = await axiosClient.get(
      `/tickets/getproject/members/${projectId}`
    );
    if (res.data?.message === "Success") {
      setProjectMembers(res.data.data);
    }
  };

  useEffect(() => {
    if (selectedItem?.project_id) {
      fetchProjectMembers(selectedItem.project_id);
    }
  }, [selectedItem]);

  // Refresh data when ticket status changes from detail modal
  const handleTicketStatusChanged = () => {
    fetchAll();
  };

  const tableColumns = React.useMemo(() => columns(), []);

  return (
    <div>
      <TicketModal
        open={showTicketModal}
        onClose={() => setShowTicketModal(false)}
        projects={projects}
      />
      <StatusTabs
        statuses={statuses}
        allTickets={allTickets}
        activeStatus={activeStatus}
        setActiveStatus={setActiveStatus}
      />
      <div className="relative flex">
        <div className="w-full overflow-auto">
          {loading ? (
            <div className="flex justify-center items-center h-full p-2">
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
                Loading...
              </span>
            </div>
          ) : (
            <DataTable
              statuses={statuses}
              columns={tableColumns}
              data={filteredTickets}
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
            statuses={statuses}
            priorities={priorities}
            assigneesList={projectMembers}
            onStatusChanged={handleTicketStatusChanged}
          />
        </div>
      )}
    </div>
  );
};

export default QuickStartCard;
