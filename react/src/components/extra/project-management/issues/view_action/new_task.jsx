import React, { useState, useEffect } from "react";
import { LuCircleDashed } from "react-icons/lu";
import { PiCircleLight } from "react-icons/pi";
import { FaCheckCircle, FaTimesCircle, FaUserCircle } from "react-icons/fa";
import { FaRegCircleDot } from "react-icons/fa6";
import { TbProgressCheck } from "react-icons/tb";

import { BsPersonCircle, BsBarChart } from "react-icons/bs";
import { format } from "date-fns";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon } from "lucide-react";
import { z } from "zod";
import { Separator } from "@/components/ui/separator";

export default function NewTask({ onCreate, onClose }) {
  // ── Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [dueDate, setDueDate] = useState(new Date());

  // ── Dropdown visibility
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);

  // ── Validation errors
  const [titleError, setTitleError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [priorityError, setPriorityError] = useState("");
  const [assigneeError, setAssigneeError] = useState("");

  // ── Dropdown options
  const [statusOptions, setStatusOptions] = useState([]);
  const [priorityOptions, setPriorityOptions] = useState([]);
  const [assigneeOptions, setAssigneeOptions] = useState([]);

  useEffect(() => {
    setStatusOptions([
      { label: "Open", icon: <LuCircleDashed /> },
      { label: "Assigned", icon: <FaUserCircle /> },
      { label: "In-Progress", icon: <TbProgressCheck /> },
      { label: "On Hold", icon: <FaRegCircleDot /> },
      // { label: "Resolved", icon: <FaCheckCircle /> },
      // { label: "Closed", icon: <FaTimesCircle /> },
      { label: "Reopened", icon: <LuCircleDashed /> },
    ]);
    setPriorityOptions([
      { label: "Urgent", icon: <FaCheckCircle /> },
      { label: "High", icon: <LuCircleDashed /> },
      { label: "Medium", icon: <FaRegCircleDot /> },
      { label: "Low", icon: <PiCircleLight /> },
      { label: "None", icon: <FaTimesCircle /> },
    ]);
    setAssigneeOptions([
      { label: "Support", icon: <BsPersonCircle /> },
      { label: "User2", icon: <BsPersonCircle /> },
      { label: "User3", icon: <BsPersonCircle /> },
    ]);
  }, []);

  // ── Validation function
  const validate = () => {
    let ok = true;
    const titleSchema = z.string().min(1);
    const descSchema = z.string().min(1);

    if (!titleSchema.safeParse(title).success) {
      setTitleError("Title is required");
      ok = false;
    } else {
      setTitleError("");
    }

    if (!descSchema.safeParse(description).success) {
      setDescriptionError("Description is required");
      ok = false;
    } else {
      setDescriptionError("");
    }

    if (!selectedStatus) {
      setStatusError("Status is required");
      ok = false;
    } else {
      setStatusError("");
    }

    if (!selectedPriority) {
      setPriorityError("Priority is required");
      ok = false;
    } else {
      setPriorityError("");
    }

    if (!selectedAssignee) {
      setAssigneeError("Assignee is required");
      ok = false;
    } else {
      setAssigneeError("");
    }

    return ok;
  };

  // ── Handle form submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const newTask = {
      id: Date.now(),
      identifierId: "NEW-1",
      work_item: title,
      description,
      state: selectedStatus,
      priority: selectedPriority,
      assignees: selectedAssignee,
      labels: "",
      modules: "null",
      cycle: "null",
      start_date: format(new Date(), "yyyy-MM-dd"),
      due_date: format(dueDate, "yyyy-MM-dd"),
      estimate: "null",
      created_on: format(new Date(), "yyyy-MM-dd"),
      updated_on: format(new Date(), "yyyy-MM-dd"),
      link: "null",
      attachment: "null",
      sub_work_item: "null",
      created_by: "current_user",
    };

    onCreate(newTask);
    onClose();
  };

  return (
    <form
      className="flex flex-col w-full bg-gray-50 p-4"
      onSubmit={handleSubmit}
    >
      {/* ── Title & Description ── */}
      <div className="space-y-2 border-b-[1px] pb-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Create new ticket</h2>
          {/* Date picker */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                variant="outline"
                className="bg-gray-200 px-3 py-1 text-xs font-normal border rounded-md flex items-center gap-1"
              >
                <CalendarIcon className="mr-1 h-3 w-3 text-xs" />
                {format(dueDate, "PPP")}
              </button>
            </PopoverTrigger>
            {/* <div className="p-2 bg-white border rounded-md shadow-md">
              <input
                type="date"
                value={format(dueDate, "yyyy-MM-dd")}
                onChange={(e) => setDueDate(new Date(e.target.value))}
                className="border rounded px-1 py-0.5 text-xs"
              />
            </div> */}
          </Popover>
        </div>

        <input
          className="py-3 mt-4 border w-full rounded-md pl-2"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {titleError && <p className="text-red-500 text-xs">{titleError}</p>}

        <textarea
          className="w-full py-3 border rounded-md pl-2"
          placeholder="Click to add description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {descriptionError && (
          <p className="text-red-500 text-xs">{descriptionError}</p>
        )}
      </div>

      {/* ── Status / Priority / Assignee / Date ── */}
      <div className="border-t-[0.5px] pt-2">
        <div className="flex flex-wrap gap-1 text-sm relative">
          {/* Status dropdown */}
          <div className="relative">
            <button
              type="button"
              className="px-2 py-3 border rounded-md flex items-center gap-1"
              onClick={() => setShowStatusDropdown((prev) => !prev)}
            >
              {selectedStatus ? (
                <>
                  {statusOptions.find((o) => o.label === selectedStatus)?.icon}{" "}
                  {selectedStatus}
                </>
              ) : (
                <>
                  <FaRegCircleDot /> Status
                </>
              )}
            </button>
            {showStatusDropdown && (
              <div className="absolute z-10 bg-white border rounded-md shadow-md mt-1">
                {statusOptions.map(({ label, icon }) => (
                  <>
                    <div
                      key={label}
                      className="px-2 py-1 text-xs hover:bg-gray-200 cursor-pointer flex items-center gap-1"
                      onClick={() => {
                        setSelectedStatus(label);
                        setShowStatusDropdown(false);
                      }}
                    >
                      {icon} {label}
                    </div>
                    <Separator />
                  </>
                ))}
              </div>
            )}
            {statusError && (
              <p className="text-red-500 text-xs mt-1">{statusError}</p>
            )}
          </div>

          {/* Priority dropdown */}
          <div className="relative">
            <button
              type="button"
              className="px-2 py-3 border rounded-md flex items-center gap-1"
              onClick={() => setShowPriorityDropdown((prev) => !prev)}
            >
              {selectedPriority ? (
                <>
                  {
                    priorityOptions.find((o) => o.label === selectedPriority)
                      ?.icon
                  }{" "}
                  {selectedPriority}
                </>
              ) : (
                <>
                  <BsBarChart /> Priority
                </>
              )}
            </button>
            {showPriorityDropdown && (
              <div className="absolute z-10 bg-white border rounded-md shadow-md mt-1">
                {priorityOptions.map(({ label, icon }) => (
                  <>
                    <div
                      key={label}
                      className="px-2 py-1 text-xs hover:bg-gray-200 cursor-pointer flex items-center gap-1"
                      onClick={() => {
                        setSelectedPriority(label);
                        setShowPriorityDropdown(false);
                      }}
                    >
                      {icon} {label}
                    </div>
                    <Separator />
                  </>
                ))}
              </div>
            )}
            {priorityError && (
              <p className="text-red-500 text-xs mt-1">{priorityError}</p>
            )}
          </div>

          {/* Assignee dropdown */}
          <div className="relative">
            <button
              type="button"
              className="px-2 py-3 border rounded-md flex items-center gap-1"
              onClick={() => setShowAssigneeDropdown((prev) => !prev)}
            >
              {selectedAssignee ? (
                <>
                  {
                    assigneeOptions.find((o) => o.label === selectedAssignee)
                      ?.icon
                  }{" "}
                  {selectedAssignee}
                </>
              ) : (
                <>
                  <BsPersonCircle /> Assignees
                </>
              )}
            </button>
            {showAssigneeDropdown && (
              <div className="absolute z-10 bg-white border rounded-md shadow-md mt-1">
                {assigneeOptions.map(({ label, icon }) => (
                  <>
                    <div
                      key={label}
                      className="px-2 py-1 text-xs hover:bg-gray-200 cursor-pointer flex items-center gap-1"
                      onClick={() => {
                        setSelectedAssignee(label);
                        setShowAssigneeDropdown(false);
                      }}
                    >
                      {icon} {label}
                    </div>
                    <Separator />
                  </>
                ))}
              </div>
            )}
            {assigneeError && (
              <p className="text-red-500 text-xs mt-1">{assigneeError}</p>
            )}
          </div>

          <div>
            <span className="flex justify-start gap-2">
              <button className="  border border-gray-300 px-2 py-3 rounded-md bg-gray-100">
                Select Files
              </button>
              <p className="mt-3 pt-3 text-xs font-light">
                Max File Upload Size 10MB *
              </p>
            </span>
          </div>
        </div>

        {/* Save / Discard buttons */}
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            className="px-3 py-2 border rounded-md bg-gray-100 flex items-center gap-1 text-xs"
            onClick={onClose}
          >
            {/* <FaTimesCircle />  */}
            Discard
          </button>
          <button
            type="submit"
            className="px-4 py-2 border rounded-md bg-[#e11d48] text-white flex items-center gap-1 text-xs"
          >
            {/* <FaCheckCircle />  */}
            Add
          </button>
        </div>
      </div>
    </form>
  );
}
