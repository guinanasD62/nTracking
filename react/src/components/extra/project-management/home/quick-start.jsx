// ... all your imports
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FilePlusIcon,
  UserRoundPlusIcon,
  UsersIcon,
  WorkflowIcon,
  Eye,
  Pencil,
  Trash, // unused
  Plus, // unused
  X,
} from "lucide-react";
import CreateProject from "./create-project";
import ProjectFeatureModal from "./work-item";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axiosClient from "@/lib/axios-client";

const QuickStartCard = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFeatureModal, setShowFeatureModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [activeStatus, setActiveStatus] = useState(null);
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  // const [mode, setMode] = useState(null); // unused
  const [ticketData, setTicketData] = useState({});
  const [ticketListModal, setTicketListModal] = useState(false);
  const [ticketList, setTicketList] = useState([]);
  const [editModal, setEditModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [ticketStatuses, setTicketStatuses] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [updating, setUpdating] = useState(false);
  const [recentActivities, setRecentActivities] = useState([]);  // New state to track recent activities


  const navigate = useNavigate();

  const projectId = "602b5650-8324-4753-9115-c7b89c6100a0";

  const statusMap = {
    1: "Open",
    2: "Assigned",
    3: "In Progress",
    4: "On Hold",
    5: "Resolved",
    6: "Reject",
    7: "Closed",
  };
  const allStatuses = Object.values(statusMap);

  useEffect(() => {
    fetchStatuses();
    fetchPriorities();
    fetchAssignees();
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [filterStartDate, filterEndDate]);

  const fetchTickets = async () => {
    try {
      const res = await axiosClient.get("/tickets");
      let filtered = res.data;

      if (filterStartDate && filterEndDate) {
        const start = new Date(filterStartDate);
        const end = new Date(filterEndDate);
        filtered = filtered.filter((ticket) => {
          const created = new Date(ticket.date_created || ticket.created_at);
          return created >= start && created <= end;
        });
      }

      const grouped = filtered.reduce((acc, ticket) => {
        const statusName = ticket.status?.name || statusMap[ticket.status?.id] || "Open";
        if (!acc[statusName]) acc[statusName] = [];
        acc[statusName].push(ticket);
        return acc;
      }, {});
      setTicketData(grouped);
    } catch {
      toast.error("Failed to fetch tickets");
    }
  };

    const fetchStatuses = async () => {
      try {
        const res = await axiosClient.get("/tickets/getstatus");  
        setTicketStatuses(Array.isArray(res.data) ? res.data : res.data.data || []);
      } catch {
        toast.error("Failed to fetch ticket statuses");
      }
    };
  
    const fetchPriorities = async () => {
        try {
          const res = await axiosClient.get("/tickets/getpriority");
          setPriorities(Array.isArray(res.data) ? res.data : res.data.data || []);
        } catch {
          toast.error("Failed to fetch priorities");
        }
      };

    const fetchAssignees = async () => {
      try {
        const res = await axiosClient.get(`/tickets/getproject/members/${projectId}`);
        setAssignees(Array.isArray(res.data) ? res.data : res.data.data || []);
      } catch {
        toast.error("Failed to fetch assignees");
      }
    };

    // Fetch Assignee by Ticket ID
  const fetchAssignee = async (ticketId) => {
    try {
      const res = await axiosClient.get(`/tickets/assignee/${ticketId}`);
      setSelectedTicket((prevTicket) => ({
        ...prevTicket,
        assignee: res.data,
      }));
    } catch (error) {
      toast.error("Failed to fetch assignee");
    }
  };

    // Function to log recent activity
  const addRecentActivity = (activity) => {
    setRecentActivities((prevActivities) => [activity, ...prevActivities]); // Adds the new activity at the top of the list
  };



  const handleStatusClick = (status) => {
    setActiveStatus(status);
    setTicketList(ticketData[status] || []);
    setTicketListModal(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const closeModal = () => {
    setTicketListModal(false);
    setTicketList([]);
    setActiveStatus(null);
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setViewModal(true); 
    fetchAssignee(ticket.id);  // Fetch the assignee details for this ticket
  };

  const handleEditTicket = (ticket) => {
    setSelectedTicket(ticket);
    setEditModal(true);
  };

  const closeViewModal = () => {
    setSelectedTicket(null);
    setViewModal(false);
  };

  const closeEditModal = () => {
    setSelectedTicket(null);
    setEditModal(false);
  };

  const getAssigneeName = (ticket) => {
    return ticket.assignee?.first_name
      ? `${ticket.assignee.first_name} ${ticket.assignee.last_name}`
      : ticket.assignee || "N/A";
  };

  // Save edited ticket
 const handleSaveEdit = async () => {
  setUpdating(true);
  try {
    const updated = {
      subject: selectedTicket.subject,
      description: selectedTicket.description,
      priority_id: selectedTicket.priority?.id,
      status_id: selectedTicket.status?.id,
      aassignee_id: selectedTicket.assignee?.id,
    };

    // Make the API call to update the ticket (including assignee if changed)
    await axiosClient.put(`/tickets/${selectedTicket.id}`, updated);
    toast.success("Ticket updated successfully");

     // Log recent activity for saving ticket
    addRecentActivity(`Ticket #${selectedTicket.id} updated`);

    setEditModal(false);    // refresh data to reflect updates
    setSelectedTicket(null);
    await fetchTickets();   // refresh data
  } catch (error) {
    toast.error("Failed to update ticket");
  } finally {
    setUpdating(false);
  }
};

const handleUpdateAssignee = async (ticketId, newAssigneeId) => {
    try {
      await axiosClient.put("/tickets/updateassignee", {
        ticket_id: ticketId,
        assignee_id: newAssigneeId,
      });
  
      // Log recent activity for updating assignee
      addRecentActivity(`Assignee for Ticket #${ticketId} updated`);

      // Refresh the ticket list to reflect the change
          fetchTickets();
        } catch (error) {
          toast.error("Failed to update assignee");
        }
      };

  return (
    <div>
      <p className="text-xl font-bold mb-4 text-black-700">Project Management Ticketing</p>

      <div className="p-4">
        <div className="flex flex-wrap gap-4 mb-6 items-end">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <div className="flex flex-col justify-end">
            <button
              onClick={fetchTickets}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-300 text-white font-medium px-4 py-2 rounded-lg shadow transition"
            >
              Search
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {Object.values(statusMap).map((status) => (
            <button
              key={status}
              onClick={() => handleStatusClick(status)}
              className={`flex flex-col items-center p-4 rounded-full shadow-md hover:scale-105 transition-all ${
                activeStatus === status ? "bg-gray-200" : "bg-red-600 text-white"
              }`}
            >
              <span className="text-xl font-extrabold">
                {(ticketData[status] || []).length}
              </span>
              <span className="text-sm">{status}</span>
            </button>
          ))}
        </div>


        {/* Ticket Table */}   
        {ticketListModal && (
          <div className="mt-8">
            <div className="bg-white rounded-xl shadow-xl w-full overflow-auto max-h-[80vh] relative">
              <div className="overflow-x-auto">
                <table className="w-full text-left border rounded-xl overflow-hidden text-sm">
                  <thead>
                    <tr className="bg-red-100">
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Assignee</th>
                      <th className="py-3 px-4">Created Date</th>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Site</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticketList.map((ticket) => (
                      <tr
                        key={ticket.id || ticket.subject}
                        className="border-t hover:bg-red-50"
                      >
                        <td className="py-2 px-4">{ticket.id}</td>
                        <td className="py-2 px-4">{ticket.subject}</td>
                        <td
                          className="py-2 px-4 max-w-xs truncate"
                          title={ticket.description}
                        >
                          {ticket.description}
                        </td>
                        <td className="py-2 px-4">
                          {ticket.priority?.name || ticket.priority}
                        </td>
                        <td className="py-2 px-4">
                          {ticket.status?.name || ticket.status}
                        </td>
                        <td className="py-2 px-4">{getAssigneeName(ticket)}</td>
                        <td className="py-2 px-4">
                          {ticket.date_created || ticket.created_at}
                        </td>
                        <td className="py-2 px-4">
                          {ticket.user?.first_name} {ticket.user?.last_name}
                        </td>
                        <td className="py-2 px-4">{ticket.user?.site}</td>
                        <td className="py-2 px-4 flex space-x-2">
                          <button
                            onClick={() => handleViewTicket(ticket)}
                            className="text-red-600 hover:text-red-800"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleEditTicket(ticket)}
                            className="text-yellow-600 hover:text-yellow-800"
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

         {(viewModal || editModal) && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 px-6 py-10">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl p-4 md:p-6 overflow-x-auto max-h-[75vh]">
            <button
              onClick={viewModal ? closeViewModal : closeEditModal}
              className="absolute top-4 right-4 text-gray-600 hover:text-red-400"
            >
              <X size={20} />
            </button>

              <div className="flex flex-col gap-4">
                {viewModal && (
                  <div>
                    <h2 className="text-xl font-bold mb-4 text-red-600">
                      Ticket Detail - #{selectedTicket.id}
                    </h2>
                    <div className="flex flex-col gap-2 text-sm">
                      <div>
                        <strong>Project:</strong>{" "}
                        {selectedTicket.project_name || "nTrac"}
                      </div>
                      <div>
                        <strong>Subject:</strong> {selectedTicket.subject}
                      </div>
                      <div>
                        <strong>Priority:</strong>{" "}
                        {selectedTicket.priority?.name}
                      </div>
                      <div>
                        <strong>Status:</strong> {selectedTicket.status?.name}
                      </div>
                      <div>
                        <strong>Assignee:</strong>{" "}
                        {getAssigneeName(selectedTicket)}
                      </div>
                      <div>
                        <strong>Created Date:</strong>{" "}
                        {selectedTicket.date_created || selectedTicket.created_at}
                      </div>
                      <div>
                        <strong>User:</strong> {selectedTicket.user?.first_name}{" "}
                        {selectedTicket.user?.last_name}
                      </div>
                      <div>
                        <strong>Site:</strong> {selectedTicket.user?.site}
                      </div>
                      <div>
                        <strong>Description:</strong>{" "}
                        {selectedTicket.description}
                      </div>
                    </div>
                  </div>
                )}

              {editModal && (
                  <div>
                    <h2 className="text-xl font-bold mb-4 text-yellow-600">
                      Edit Ticket - #{selectedTicket.id}
                    </h2>
                    <div className="flex flex-col gap-2 text-sm">
                      <div><strong>Project:</strong> {selectedTicket.project_name || "nTrac"}</div>

                      <div>
                        <label className="block font-semibold">Subject:</label>
                        <input
                          type="text"
                          value={selectedTicket.subject}
                          onChange={(e) =>
                            setSelectedTicket({
                              ...selectedTicket,
                              subject: e.target.value,
                            })
                          }
                          className="w-full border p-2 rounded mt-1"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold">Description:</label>
                        <textarea
                          value={selectedTicket.description}
                          onChange={(e) =>
                            setSelectedTicket({
                              ...selectedTicket,
                              description: e.target.value,
                            })
                          }
                          className="w-full border p-2 rounded mt-1"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold">Status:</label>
                        <select
                          value={selectedTicket.status?.id || ""}
                          onChange={(e) =>
                            setSelectedTicket({
                              ...selectedTicket,
                              status: ticketStatuses.find(
                                (s) => s.id === +e.target.value
                              ),
                            })
                          }
                          className="w-full border p-2 rounded mt-1"
                        >
                        {Array.isArray(ticketStatuses) &&
                          ticketStatuses.map((status) => (
                            <option key={status.id} value={status.id}>
                              {status.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold">Priority:</label>
                        <select
                          value={selectedTicket.priority?.id || ""}
                          onChange={(e) =>
                            setSelectedTicket({
                              ...selectedTicket,
                              priority: priorities.find(
                                (p) => p.id === +e.target.value
                              ),
                            })
                          }
                          className="w-full border p-2 rounded mt-1"
                        >
                          <option value="">Select priority</option>
                          {(priorities || []).map((priority) => (
                            <option key={priority.id} value={priority.id}>
                              {priority.name}
                            </option>
                          ))}
                        </select>
                      </div>

                   {/* Assignee Dropdown */}
                     <div>
                          <label className="block font-semibold">Assignee:</label>
                          <select
                            value={selectedTicket.assignee?.id || ""}
                            onChange={(e) => {
                              const newAssigneeId = e.target.value;
                              setSelectedTicket({
                                ...selectedTicket,
                                assignee: assignees.find((a) => a.id === +newAssigneeId), // Update assignee in state
                              });
                              handleUpdateAssignee(selectedTicket.id, newAssigneeId); // Update assignee via API
                            }}
                            className="w-full border p-2 rounded mt-1"
                          >
                            <option value="">Select assignee</option>
                            {assignees.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.first_name} {user.last_name}
                              </option>
                            ))}
                          </select>
                        </div>
                    </div>

                    <div className="mt-4 flex justify-between">
                    <button onClick={() => setEditModal(false)} 
                    className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded">
                        Cancel
                      </button>
                      <button onClick={handleSaveEdit} 
                      className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded text-white">
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="p-4"></div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 sm:grid-cols-1">
                <Card className="h-64 flex items-center justify-center shadow-md hover:shadow-xl transition-shadow duration-400 cursor-pointer" onClick={() => setShowCreateModal(true)}>
                  <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <CardHeader className="mt-2 p-4 bg-red-300 rounded-full">
                      <FilePlusIcon className="w-10 h-10 text-white" />
                    </CardHeader>
                    <CardTitle className="text-sm font-bold text-black-800">Create a project</CardTitle>
                    <CardContent className="text-xs space-y-2">
                      <p className="text-red-700">Most things start with a project</p>
                      <button className="text-red-600 hover:underline font-semibold">Get started</button>
                    </CardContent>
                  </div>
                </Card>

                <Card className="h-64 flex items-center justify-center shadow-md hover:shadow-xl transition-shadow duration-400">
                  <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <CardHeader className="mt-2 p-4 bg-red-300 rounded-full">
                      <UsersIcon className="w-10 h-10 text-white" />
                    </CardHeader>
                    <CardTitle className="text-sm font-bold text-black-800">Invite your team</CardTitle>
                    <CardContent className="text-xs space-y-2">
                      <p className="text-red-700">Build, ship, and manage with coworkers.</p>
                      <button onClick={() => navigate(`/project-management/${projectId}/settings/members`)} className="text-red-600 hover:underline font-semibold">Get them in</button>
                    </CardContent>
                  </div>
                </Card>

                <Card className="h-64 flex items-center justify-center shadow-md hover:shadow-xl transition-shadow duration-400">
                  <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <CardHeader className="mt-2 p-4 bg-red-300 rounded-full">
                      <WorkflowIcon className="w-10 h-10 text-white" />
                    </CardHeader>
                    <CardTitle className="text-sm font-bold text-black-800">Set up your workspace</CardTitle>
                    <CardContent className="text-xs space-y-2">
                      <p className="text-red-700">Turn features on or off.</p>
                      <a href="/your-target-page" className="text-red-600 hover:underline font-semibold">Configure this workspace</a>
                    </CardContent>
                  </div>
                </Card>

                <Card className="h-64 flex items-center justify-center shadow-md hover:shadow-xl transition-shadow duration-400">
                  <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <CardHeader className="mt-2 p-4 bg-red-300 rounded-full">
                      <UserRoundPlusIcon className="w-10 h-10 text-white" />
                    </CardHeader>
                    <CardTitle className="text-sm font-bold text-black-800">Make Plane yours</CardTitle>
                    <CardContent className="text-xs space-y-2">
                      <p className="text-red-700">Choose your picture, colors, and more.</p>
                      <a href="/your-target-page" className="text-red-600 hover:underline font-semibold">Configure this workspace</a>
                    </CardContent>
                  </div>
                </Card>
              </div>

        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="relative bg-white rounded-md shadow-lg w-full max-w-2xl max-h-[75vh] overflow-y-auto p-6">
              <button
                className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl"
                onClick={() => setShowCreateModal(false)}
              >
                <X />
              </button>
              <CreateProject
                closeModal={() => setShowCreateModal(false)}
                openNextModal={() => {
                  setShowCreateModal(false);
                  setShowFeatureModal(true);
                }}
              />
            </div>
          </div>
        )}

        {showFeatureModal && (
          <ProjectFeatureModal
            onClose={() => setShowFeatureModal(false)}
            onOpenProject={() => {
              setShowFeatureModal(false);
              toast.success("Project created");
              toast("Project created");
            }}
          />
        )}
      </div>
    </div>
  );
};

export default QuickStartCard;
