// user table only
import React, { useState, useRef, useEffect } from "react";
import { FaRegCircle } from "react-icons/fa";
import { MdOutlineDateRange, MdDateRange, MdComment } from "react-icons/md";
import { Separator } from "@/components/ui/separator";
import { DatePicker } from "@/components/extra/date-picker";
import axiosClient from "@/lib/axios-client";
import { toast } from "react-toastify";
import { PiFileXFill } from "react-icons/pi";
import { FaPerson } from "react-icons/fa6";
import { BsPersonWorkspace } from "react-icons/bs";

function useDebouncedPatch(id) {
  const timeoutRef = useRef(null);
  const patchWorkItem = (patchData) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      // No-op
    }, 1000);
  };
  return patchWorkItem;
}

export default function SideDetailModal({
  item,
  comments,
  onClose,
  onCommentAdded,
  onUpdate,
  statuses = [],
  priorities = [],
}) {
  const [workItem, setWorkItem] = useState(item.subject || "");
  const [description, setDescription] = useState(item.description || "");
  const [state, setState] = useState(item.status || "");
  const [priority, setPriority] = useState(item.priority || "");
  const [assignees, setAssignees] = useState(item.assignee || "Unassigned");
  const [assigneename, setassigneename] = useState(
    item.assigneeName || "Unassigned"
  );
  const [labels, setLabels] = useState(item.labels || "");
  const [createdDate, setCreatedDate] = useState(item.date_created || "");
  const [startDate, setStartDate] = useState(item.start_date || "");
  const [dueDate, setDueDate] = useState(item.due_date || "");
  const [createdBy] = useState(item.created_by || "-");
  const [createdByName] = useState(item.created_by_name || "-");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newComment, setNewComment] = useState("");
  const current_user = localStorage.getItem("USERID");
  const patchWorkItem = useDebouncedPatch(item.id);

  // Role checks
  const isCreator = String(current_user) === String(item.created_by);
  const isAssignee = String(current_user) === String(item.assignee);

  const canEditStatusPriorityStartDate =
    isAssignee || (isCreator && isAssignee);
  const canSeeCreatedDate = isCreator || isAssignee;

  const statusName =
    typeof item.status === "string"
      ? item.status
      : statuses.find((s) => s.id === (item.statusid || item.status))?.name ||
        "";

  // Allow reject only if status is Resolved and user is creator or assignee
  const canReject = statusName === "Resolved" && (isAssignee || isCreator);

  const propertyItem = (icon, label, content) => (
    <div className="flex items-center gap-2">
      <div className="w-5 h-5 text-gray-400 ml-2">{icon}</div>
      <div className="flex w-full text-sm text-gray-800">
        <span className="basis-1/3 text-gray-400 ml-1">{label}:</span>
        <span className="basis-2/3">{content}</span>
      </div>
    </div>
  );

  const handleRejectTicket = async () => {
    if (!newComment.trim()) {
      toast.warn("Please enter a reason for rejection.");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        ticketid: Number(item.id),
        userid: Number(current_user),
        text: newComment,
      };
      const response = await axiosClient.put("/tickets/reject", payload);
      if (response.data && response.data.status === 6) {
        toast.success("Ticket rejected!");
        setNewComment("");
        if (typeof onCommentAdded === "function") onCommentAdded();
        if (typeof onUpdate === "function")
          onUpdate({
            ...item,
            statusid: 6,
            status: "Reject",
          });
      } else {
        toast.error("Failed to reject ticket.");
      }
    } catch {
      toast.error("Could not reject ticket.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-100 text-black border-t border-gray-300">
      <header className="flex items-start justify-between p-4">
        <div className="flex flex-col gap-2 w-full max-w-lg">
          <p className="text-xl font-semibold text-black border-0 bg-gray-100 rounded px-2 py-1">
            {workItem}
          </p>
          <p className="text-gray-600 text-sm resize-none border-0 bg-gray-100 rounded px-2 py-1">
            {description}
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
            {propertyItem(
              <FaPerson />,
              "Created By",
              <p className="w-full border-0 bg-gray-100 rounded px-2 text-sm">
                {createdByName}
              </p>
            )}
            {propertyItem(
              <BsPersonWorkspace />,
              "Assignee",
              <p className="w-full border-0 bg-gray-100 rounded px-2 text-sm">
                {assigneename}
              </p>
            )}
            {canSeeCreatedDate &&
              propertyItem(
                <MdOutlineDateRange />,
                "Created date",
                <p className="w-full border-0 bg-gray-100 rounded px-2 text-sm">
                  {createdDate}
                </p>
              )}
            {canEditStatusPriorityStartDate &&
              propertyItem(
                <MdDateRange />,
                "Due date",
                <DatePicker
                  className="border-0 bg-gray-100 h-2 w-10 p-0 m-0"
                  date={dueDate ? new Date(dueDate) : new Date()}
                  setDate={(d) =>
                    patchWorkItem({
                      due_date: d.toISOString().split("T")[0],
                    })
                  }
                  disabled
                />
              )}
          </div>
        </section>

        {/* Reject & Comments Section */}
        {canReject && (
          <div className="bg-gray-50 border rounded-lg p-4 shadow-md">
            <div className="h-full mt-3 flex justify-between border rounded-lg">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full resize-none border-0 bg-gray-100 rounded px-2 py-1"
                placeholder="Required: explain reason for rejection..."
                disabled={isSubmitting}
              />
              <button
                onClick={handleRejectTicket}
                className="my-1 mx-1 bg-red-500 text-white rounded px-3 py-1 hover:bg-[#e11d48]"
                disabled={isSubmitting || !newComment.trim()}
              >
                <PiFileXFill className="h-4 w-4 inline mr-1" />
                Reject
              </button>
            </div>
            <div
              className="border-gray-300 max-w-[500px] w-[500px] p-2"
              style={{ maxHeight: "70vh" }}
            >
              <h4 className="text-base text-gray-700 font-semibold mt-2 mb-2">
                Comments
              </h4>
              {comments && comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id}>
                    <div className="mt-4 flex items-center justify-between text-xs text-gray-500 mb-2">
                      <div className="flex items-center gap-2">
                        <MdComment className="w-6 h-6 text-gray-400 rounded-full border border-gray-300 p-1" />
                        <span>By User: {comment.posted_by_name}</span>
                      </div>
                      <span>
                        {new Date(comment.date_posted).toLocaleString()}
                      </span>
                    </div>
                    <div className="ml-2 border-l-2 border-gray-300">
                      <div className="ml-4 flex items-start gap-2 bg-gray-50 border p-4 rounded-lg w-full break-words">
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

        {/* If can't reject, just show comments */}
        {!canReject && (
          <div className="bg-gray-50 border rounded-lg p-4 shadow-md">
            <div
              className="border-gray-300 max-w-[500px] w-[500px] p-2"
              style={{ maxHeight: "70vh" }}
            >
              <h4 className="text-base text-gray-700 font-semibold mt-2 mb-2">
                Comments
              </h4>
              {comments && comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id}>
                    <div className="mt-4 flex items-center justify-between text-xs text-gray-500 mb-2">
                      <div className="flex items-center gap-2">
                        <MdComment className="w-6 h-6 text-gray-400 rounded-full border border-gray-300 p-1" />
                        <span>By User: {comment.posted_by_name}</span>
                      </div>
                      <span>
                        {new Date(comment.date_posted).toLocaleString()}
                      </span>
                    </div>
                    <div className="ml-2 border-l-2 border-gray-300">
                      <div className="ml-4 flex items-start gap-2 bg-gray-50 border p-4 rounded-lg w-full break-words">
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
