import React, { useState, useEffect } from "react";
import { FaRegCircle } from "react-icons/fa";
import {
  MdOutlineDateRange,
  MdDateRange,
  MdOutlineAddComment,
  MdComment,
} from "react-icons/md";
import { Separator } from "@/components/ui/separator";
import { DatePicker } from "@/components/extra/date-picker";
import axiosClient from "@/lib/axios-client";
import { toast } from "react-toastify";
import TicketActionButtons from "./ticket-action-buttons";
import { FaPerson } from "react-icons/fa6";
import { BsPersonWorkspace, BsBarChart, BsCalendarDate } from "react-icons/bs";
import { GrInProgress } from "react-icons/gr";

export default function SideDetailModal({
  item,
  comments,
  onClose,
  onCommentAdded,
  onUpdate,
  statuses = [],
  assigneesList = [],
  onStatusChanged,
}) {
  const current_user = Number(localStorage.getItem("USERID") || 0);

  const [edited, setEdited] = useState({
    subject: item.subject || "",
    description: item.description || "",
    statusid: item.statusid,
    priority: item.priority,
    assignee: item.assignee,
  });
  const [initialStatusId, setInitialStatusId] = useState(item.statusid);
  const [initialPriorityId, setInitialPriorityId] = useState(item.priority);
  const [isSaving, setIsSaving] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [priorityOptions, setPriorityOptions] = useState([]);

  useEffect(() => {
    axiosClient
      .get("/tickets/getpriority")
      .then((res) => setPriorityOptions(res.data.data || []))
      .catch(() => toast.error("Failed to fetch priorities"));
  }, []);

  useEffect(() => {
    setEdited({
      subject: item.subject || "",
      description: item.description || "",
      statusid: item.statusid,
      priority: item.priority,
      assignee: item.assignee,
    });
    setInitialStatusId(item.statusid);
    setInitialPriorityId(item.priority);
    setNewComment("");
  }, [item]);

  const isDirty =
    edited.subject !== item.subject ||
    edited.description !== item.description ||
    edited.assignee !== item.assignee ||
    edited.priority !== item.priority;

  const statusChanged = false; // status not updatable here
  const priorityChanged = edited.priority !== initialPriorityId;
  const mustCommentForChanges = priorityChanged;

  const isClosed = Number(item.statusid) === 5 || Number(item.statusid) === 7;
  const isOpen = Number(item.statusid) === 1;
  const isCreator = String(current_user) === String(item.created_by);
  const isAssignee = String(current_user) === String(item.assignee);
  const canEdit = isClosed
    ? false
    : isOpen
    ? true
    : isAssignee || (isCreator && isAssignee);
  const showProgressButtons = isOpen || isAssignee || (isCreator && isAssignee);

  const handleFieldChange = (field, value) => {
    setEdited((prev) => ({ ...prev, [field]: value }));
  };

  const handleAssigneeChange = async (newAssigneeId) => {
    if (Number(edited.assignee) === Number(newAssigneeId)) return;
    setIsSaving(true);
    try {
      const payload = {
        ticketid: Number(item.id),
        userid: current_user,
        assignee: Number(newAssigneeId),
      };
      await axiosClient.put("/tickets/updateassignee", payload);
      toast.success("Assignee updated!");
      setEdited((prev) => ({
        ...prev,
        assignee: Number(newAssigneeId),
        statusid: 2,
      }));
      onUpdate({
        ...item,
        assignee: Number(newAssigneeId),
        statusid: 2,
      });
      if (typeof onStatusChanged === "function") onStatusChanged();
    } catch {
      toast.error("Could not update assignee.");
    } finally {
      setIsSaving(false);
    }
  };

  // Only updates subject, description (not status, not priority!)
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save description/subject only, NO status, NO priority
      const payload = {
        ticketid: Number(item.id),
        userid: current_user,
        text: newComment || "", // Not required for just desc/subject update
        // NO status, NO priority here
      };
      await axiosClient.post("/tickets/comment", payload);

      toast.success("Changes saved!");
      setNewComment("");
      setInitialStatusId(edited.statusid);
      setInitialPriorityId(edited.priority);
      onUpdate({
        ...item,
        subject: edited.subject,
        description: edited.description,
      });
      if (typeof onStatusChanged === "function") onStatusChanged();
    } catch (e) {
      toast.error("Could not save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  // Only updates priority (and adds comment), like assignee
  const handlePriorityChange = async (e) => {
    const newPriority = Number(e.target.value);
    if (newPriority === edited.priority) return;
    setIsSaving(true);
    try {
      const payload = {
        ticketid: Number(item.id),
        userid: current_user,
        priority: newPriority,
      };
      await axiosClient.put("/tickets/updatepriority", payload);
      toast.success("Priority updated!");
      setEdited((prev) => ({
        ...prev,
        priority: newPriority,
      }));
      onUpdate({
        ...item,
        priority: newPriority,
      });
      setInitialPriorityId(newPriority);
      if (typeof onStatusChanged === "function") onStatusChanged();
    } catch {
      toast.error("Could not update priority.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    setIsSaving(true);
    try {
      const payload = {
        ticketid: Number(item.id),
        userid: current_user,
        text: newComment,
        priority: edited.priority,
        assignee: edited.assignee,
      };
      await axiosClient.post("/tickets/comment", payload);
      toast.success("Comment added!");
      setNewComment("");
      if (typeof onCommentAdded === "function") onCommentAdded();
    } catch (e) {
      toast.error("Could not add comment.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartTicket = async () => {
    setIsSaving(true);
    try {
      const payload = { ticketid: Number(item.id), userid: current_user };
      const response = await axiosClient.put("/tickets/start", payload);
      if (response.data && response.data.status === 3) {
        toast.success("You are now the assignee!");
        onUpdate({
          ...item,
          statusid: 3,
          assignee: current_user,
          assigneeName: "You",
        });
        if (typeof onStatusChanged === "function") onStatusChanged();
      } else {
        toast.error("Failed to start ticket.");
      }
    } catch {
      toast.error("Could not start ticket.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePauseTicket = async () => {
    setIsSaving(true);
    try {
      const payload = { ticketid: Number(item.id), userid: current_user };
      const response = await axiosClient.put("/tickets/pause", payload);
      if (response.data && response.data.status === 4) {
        toast.success("Ticket paused!");
        onUpdate({ ...item, statusid: 4 });
        if (typeof onStatusChanged === "function") onStatusChanged();
      } else {
        toast.error("Failed to pause ticket.");
      }
    } catch {
      toast.error("Could not pause ticket.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDoneTicket = async () => {
    setIsSaving(true);
    try {
      const payload = { ticketid: Number(item.id), userid: current_user };
      const response = await axiosClient.put("/tickets/done", payload);
      if (response.data && response.data.status === 5) {
        toast.success("Ticket marked as done!");
        onUpdate({ ...item, statusid: 5 });
        if (typeof onStatusChanged === "function") onStatusChanged();
      } else {
        toast.error("Failed to complete ticket.");
      }
    } catch {
      toast.error("Could not complete ticket.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRejectTicket = async () => {
    setIsSaving(true);
    try {
      const payload = { ticketid: Number(item.id), userid: current_user };
      const response = await axiosClient.put("/tickets/reject", payload);
      if (response.data && response.data.status === 6) {
        toast.success("Ticket rejected!");
        onUpdate({ ...item, statusid: 6 });
        if (typeof onStatusChanged === "function") onStatusChanged();
      } else {
        toast.error("Failed to reject ticket.");
      }
    } catch {
      toast.error("Could not reject ticket.");
    } finally {
      setIsSaving(false);
    }
  };

  function formatPosition(position) {
    if (typeof position === "string" && position.trim().startsWith("[")) {
      try {
        const parsed = JSON.parse(position);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0];
        }
      } catch {
        return position;
      }
    }
    return position || "";
  }

  // ---- DUE DATE VALIDATION LOGIC ----
  function getPriorityObj(priorityId) {
    return priorityOptions.find((p) => Number(p.id) === Number(priorityId));
  }

  function getAllocatedDueDate(item, priorityId) {
    const base = item.created_at || item.date_created;
    const p = getPriorityObj(priorityId);
    if (!base || !p) return null;
    const d = new Date(base.replace(" ", "T"));
    d.setHours(d.getHours() + Number(p.hours || 0));
    return d;
  }

  function getStatusIdByName(statuses, name) {
    const status = statuses.find(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    return status ? status.id : null;
  }

  function isOverdue(item, priorityId, statusid) {
    const resolvedId = getStatusIdByName(statuses, "Resolved");
    const rejectedId = getStatusIdByName(statuses, "Reject");
    const closedId = getStatusIdByName(statuses, "Closed");
    if ([resolvedId, rejectedId, closedId].includes(statusid)) return false;
    const allocDue = getAllocatedDueDate(item, priorityId);
    if (!allocDue) return false;
    return new Date() > allocDue;
  }

  return (
    <div className="flex flex-col h-full bg-gray-100 text-black border-t border-gray-300">
      <header className="flex items-start justify-between p-4">
        <div className="flex flex-col gap-2 w-full max-w-lg">
          <p className="text-xl font-semibold border-0 bg-gray-100 rounded px-2 py-1">
            {item.subject}
          </p>
          <p className="text-gray-600 text-sm resize-none border-0 bg-gray-100 rounded px-2 py-1">
            {item.description}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close details"
          className="text-gray-500 hover:text-white text-xl ml-4"
        >
          ✕
        </button>
      </header>
      <Separator />
      <div className="flex-1 overflow-auto p-4 space-y-6">
        <section>
          <h4 className="text-sm text-gray-600 font-semibold mb-2">
            Properties
          </h4>
          <div className="grid gap-y-3">
            {/* Created By */}
            <div className="flex items-center gap-2">
              <FaPerson className="w-5 h-5 text-gray-400" />
              <div className="flex w-full text-sm text-gray-800">
                <span className="basis-1/3 text-gray-400">Created By:</span>
                <span className="basis-2/3  ml-4">
                  {item.created_by_name || item.created_by || "-"}
                </span>
              </div>
            </div>
            {/* Assignee */}
            <div className="flex items-center gap-2">
              <BsPersonWorkspace className="w-5 h-5 text-gray-400" />
              <div className="flex w-full text-sm text-gray-800">
                <span className="basis-1/3 text-gray-400">Assignee:</span>
                <span className="basis-2/3">
                  <select
                    value={edited.assignee}
                    disabled={!canEdit || isSaving}
                    onChange={(e) => handleAssigneeChange(e.target.value)}
                    className="w-full border-0 bg-gray-100 rounded px-2 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {assigneesList.map((a) => (
                      <option key={a.id} value={a.userid}>
                        {a.employee.first_name} {a.employee.last_name} -{" "}
                        {formatPosition(a.employee.position)}
                      </option>
                    ))}
                  </select>
                </span>
              </div>
            </div>
            {/* Status */}
            <div className="flex items-center gap-2">
              <FaRegCircle className="w-5 h-5 text-gray-400" />
              <div className="flex w-full text-sm text-gray-800">
                <span className="basis-1/3 text-gray-400">Status:</span>
                <span className="basis-2/3 ml-4">
                  <p>
                    {statuses.find((s) => s.id === item.statusid)?.name || "-"}
                  </p>
                </span>
              </div>
            </div>
            {/* Priority */}
            <div className="flex items-center gap-2">
              <BsBarChart className="w-5 h-5 text-gray-400" />
              <div className="flex w-full text-sm text-gray-800">
                <span className="basis-1/3 text-gray-400">Priority:</span>
                <span className="basis-2/3">
                  <select
                    value={edited.priority}
                    disabled={!canEdit}
                    onChange={handlePriorityChange}
                    className="w-full border-0 bg-gray-100 rounded px-2 text-sm"
                  >
                    <option value="" disabled>
                      Select priority
                    </option>
                    {priorityOptions.map((priority) => (
                      <option key={priority.id} value={priority.id}>
                        {priority.name}
                      </option>
                    ))}
                  </select>
                </span>
              </div>
            </div>
            {/* Created date */}
            <div className="flex items-center gap-2">
              <BsCalendarDate className="w-5 h-5 text-gray-400" />
              <div className="flex w-full text-sm text-gray-800">
                <span className="basis-1/3 text-gray-400">Created date:</span>
                <span className="basis-2/3 ml-4">{item.date_created}</span>
              </div>
            </div>
            {/* Due date row with warning/color logic */}
            <div className="flex items-center gap-2">
              <MdOutlineDateRange className="w-5 h-5 text-gray-400" />
              <div className="flex w-full text-sm text-gray-800">
                <span className="basis-1/3 text-gray-400">Due date:</span>
                <span className="basis-2/3 ml-4">{item.date_due}</span>
              </div>
            </div>

            {/* Progress/Action Buttons */}
            {showProgressButtons && (
              <div className="flex items-center gap-2">
                <GrInProgress className="w-5 h-5 text-gray-400" />
                <div className="flex w-full text-sm text-gray-800">
                  <span className="basis-1/3 text-gray-400">Progress:</span>
                  <span className="basis-2/3 ml-4">
                    <TicketActionButtons
                      ticket={item}
                      isSubmitting={isSaving}
                      onAction={async (action) => {
                        if (action === "start") await handleStartTicket();
                        else if (action === "pause") await handlePauseTicket();
                        else if (action === "done") await handleDoneTicket();
                        else if (action === "reject")
                          await handleRejectTicket();
                      }}
                    />
                  </span>
                </div>
              </div>
            )}
          </div>
          {/* Save Button */}
          {isDirty && canEdit && (
            <div className="mt-4">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="rounded-lg px-4 py-2 bg-red-600 text-white  hover:bg-red-700"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </section>
        {/* Comments Section */}
        {(isCreator || isAssignee || isOpen) && (
          <div className="bg-gray-50 border rounded-lg p-4 shadow-md">
            <div className="h-full mt-3 flex justify-between border rounded-lg">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full resize-none border-0 bg-gray-100 rounded px-2 py-1"
                placeholder="Add a comment..."
              />
              <button
                onClick={handleAddComment}
                className="my-1 mx-1 bg-gray-400 text-white rounded px-3 py-1 hover:bg-[#e11d48]"
                disabled={isSaving || !newComment.trim()}
              >
                <MdOutlineAddComment className="h-4 w-4" />
              </button>
            </div>
            <div className="border-gray-300 max-w-[500px] w-[500px] p-2 h-full">
              <h4 className="text-base text-gray-700 font-semibold mt-2 mb-2">
                Comments
              </h4>
              {comments && comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id}>
                    <div className="mt-4 flex items-center justify-between text-xs text-gray-500 mb-2">
                      <div className="flex items-center gap-2">
                        <MdComment className="w-6 h-6 text-gray-400 rounded-full border border-gray-300 p-1" />
                        <span>
                          By User: {comment.posted_by_name || comment.posted_by}
                        </span>
                      </div>
                      <span>
                        {comment.updated_at
                          ? new Date(comment.updated_at).toLocaleString()
                          : comment.date_posted}
                      </span>
                    </div>
                    <div className="ml-2 border-l-2 border-gray-300 ">
                      <div className="ml-4 flex items-start gap-2 bg-gray-100 border p-4 rounded-lg w-full break-words">
                        <p className="text-sm w-full">{comment.text}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400">No comments yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
