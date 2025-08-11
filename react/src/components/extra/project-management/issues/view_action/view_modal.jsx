import React, { useState, useEffect, useRef } from "react";
import { Layers, GitMerge, Link as LinkIcon, Paperclip } from "lucide-react";
import { FaRegCircle, FaRegUser, FaRegFolderOpen } from "react-icons/fa";
import { MdOutlineDateRange, MdDateRange } from "react-icons/md";
import { BsBarChart } from "react-icons/bs";
import { MdLabelOutline } from "react-icons/md";
import { Separator } from "@/components/ui/separator";
import { DatePicker } from "@/components/extra/date-picker";

const STATES = [
  "Open",
  "Assigned",
  "In-Progress",
  "On Hold",
  "Resolved",
  "Closed",
  "Reopened",
];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const ASSIGNEES = ["you", "dguinanas"];
const LABELS = ["label1", "label2", "label3"];

function useDebouncedPatch(id) {
  const timeoutRef = useRef(null);

  const patchWorkItem = (patchData) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      console.log("Mock PATCH API for id:", id, patchData);
    }, 1000);
  };

  return patchWorkItem;
}

export default function SideDetailModal({ item, onClose, onUpdate }) {
  const [workItem, setWorkItem] = useState(item.work_item || "");
  const [description, setDescription] = useState(item.description || "");
  const [state, setState] = useState(item.state || "");
  const [priority, setPriority] = useState(item.priority || "");
  const [assignees, setAssignees] = useState(item.assignees || "");
  const [labels, setLabels] = useState(item.labels || "");
  const [createdDate, setCreatedDate] = useState(item.created_on || "");
  const [startDate, setStartDate] = useState(item.start_date || "");
  const [dueDate, setDueDate] = useState(item.due_date || "");
  const [createdBy] = useState(item.created_by || "-");

  const patchWorkItem = useDebouncedPatch(item.id);

  const updateField = (field, value) => {
    switch (field) {
      case "work_item":
        setWorkItem(value);
        break;
      case "description":
        setDescription(value);
        break;
      case "state":
        setState(value);
        break;
      case "priority":
        setPriority(value);
        break;
      case "assignees":
        setAssignees(value);
        break;
      case "labels":
        setLabels(value);
        break;
      case "start_date":
        setStartDate(value);
        break;
      case "due_date":
        setDueDate(value);
        break;
      default:
        break;
    }

    const updatedItem = {
      ...item,
      work_item: field === "work_item" ? value : workItem,
      description: field === "description" ? value : description,
      state: field === "state" ? value : state,
      priority: field === "priority" ? value : priority,
      assignees: field === "assignees" ? value : assignees,
      labels: field === "labels" ? value : labels,
      created_on: field === "created_on" ? value : createdDate,
      start_date: field === "start_date" ? value : startDate,
      due_date: field === "due_date" ? value : dueDate,
    };

    onUpdate(updatedItem);
    patchWorkItem({ [field]: value });
  };

  const propertyItem = (icon, label, content) => (
    <div className="flex items-center gap-2">
      <div className="w-5 h-5 text-gray-400">{icon}</div>
      <div className="flex w-full text-sm text-gray-800">
        <span className="basis-1/3 text-gray-400">{label}:</span>
        <span className="basis-2/3">{content}</span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-gray-100 text-black border-t border-gray-300">
      <header className="flex items-start justify-between p-4">
        <div className="flex flex-col gap-2 w-full max-w-lg">
          <input
            type="text"
            value={workItem}
            onChange={(e) => updateField("work_item", e.target.value)}
            className="text-xl font-semibold text-black border-0 bg-gray-100 rounded px-2 py-1"
          />
          <textarea
            value={description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={3}
            className="text-gray-600 text-sm resize-none border-0 bg-gray-100 rounded px-2 py-1"
          />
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
      <div className="flex gap-2 px-4 py-3 border-b border-gray-200">
        <button className="bg-gray-200 px-2 py-1 rounded text-xs font-thin flex items-center gap-1">
          <Layers className="w-4 h-4" /> Add sub-work item
        </button>
        <button className="bg-gray-200 px-2 py-1 rounded text-xs font-thin flex items-center gap-1">
          <GitMerge className="w-4 h-4" /> Add relation
        </button>
        <button className="bg-gray-200 px-2 py-1 rounded text-xs font-thin flex items-center gap-1">
          <LinkIcon className="w-4 h-4" /> Add link
        </button>
        <button className="bg-gray-200 px-2 py-1 rounded text-xs font-thin flex items-center gap-1">
          <Paperclip className="w-4 h-4" /> Attach
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-6">
        <section>
          <h4 className="text-sm text-gray-600 font-semibold mb-2">
            Properties
          </h4>
          <div className="grid gap-y-3">
            {propertyItem(
              <FaRegCircle />,
              "Status",
              <select
                value={state}
                onChange={(e) => updateField("state", e.target.value)}
                className="w-full border-0 bg-gray-100 rounded px-2  text-sm"
              >
                <option value="" disabled>
                  Select state
                </option>
                {STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            )}

            {propertyItem(
              <FaRegUser />,
              "Assignees",
              <select
                value={assignees}
                onChange={(e) => updateField("assignees", e.target.value)}
                className="w-full border-0 bg-gray-100 rounded px-2 text-sm"
              >
                <option value="" disabled>
                  Select assignee
                </option>
                {ASSIGNEES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            )}

            {propertyItem(
              <BsBarChart />,
              "Priority",
              <select
                value={priority}
                onChange={(e) => updateField("priority", e.target.value)}
                className="w-full border-0 bg-gray-100 rounded px-2 text-sm"
              >
                <option value="" disabled>
                  Select priority
                </option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            )}
            {propertyItem(
              <MdOutlineDateRange />,
              "Created date",
              <p className="w-full border-0 bg-gray-100 rounded px-2 text-sm">
                {createdDate}
              </p>
              // <DatePicker
              //   className="border-0 bg-gray-100 h-2 w-10 p-0 m-0"
              //   date={new Date(createdDate)}
              //   setDate={(d) =>
              //     updateField("created_date", d.toISOString().split("T")[0])
              //   }
              // />
            )}
            {propertyItem(
              <MdOutlineDateRange />,
              "Start date",
              <DatePicker
                className="border-0 bg-gray-100 h-2 w-10 p-0 m-0"
                date={new Date(startDate)}
                setDate={(d) =>
                  updateField("start_date", d.toISOString().split("T")[0])
                }
              />
            )}

            {propertyItem(
              <MdDateRange />,
              "Due date",
              <DatePicker
                className="border-0 bg-gray-100 h-2 w-10 p-0 m-0"
                date={new Date(dueDate)}
                setDate={(d) =>
                  updateField("due_date", d.toISOString().split("T")[0])
                }
              />
            )}

            {propertyItem(
              <MdLabelOutline />,
              "Labels",
              <select
                value={labels}
                onChange={(e) => updateField("labels", e.target.value)}
                className="w-full border-0 bg-gray-100 rounded px-2 text-sm"
              >
                <option value="" disabled>
                  Select label
                </option>
                {LABELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            )}

            {propertyItem(
              <FaRegFolderOpen />,
              "Created by",
              <p className="w-full border-0 bg-gray-100 rounded px-2 text-sm">
                {createdBy}
              </p>
            )}
          </div>
        </section>

        <h4 className="text-sm text-gray-600 font-semibold mt-2 mb-2">
          Activity
        </h4>
      </div>
    </div>
  );
}
