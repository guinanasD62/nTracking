import { useState } from "react";
import { format } from "date-fns";
import { DatePicker } from "@/components/extra/date-picker";
import { DataTableColumnHeader } from "./data-table-column-header";

const STATE_OPTIONS = [
  "Open",
  "Assigned",
  "In-Progress",
  "On Hold",
  "Resolved",
  "Closed",
  "Reopened",
];
const PRIORITY_OPTIONS = ["Urgent", "High", "Meduim", "Low", "None"];

export const columns = (onUpdate) => [
  {
    accessorKey: "work_item",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ticket" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("work_item")}</div>
    ),
  },
  {
    accessorKey: "state",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => (
      <select
        defaultValue={row.getValue("state")}
        onChange={(e) => onUpdate({ ...row.original, state: e.target.value })}
        className="max-w-max text-sm border-0 bg-transparent focus:outline-none "
      >
        {STATE_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ),
  },
  {
    accessorKey: "priority",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Priority" />
    ),
    cell: ({ row }) => (
      <select
        defaultValue={row.getValue("priority")}
        onChange={(e) =>
          onUpdate({ ...row.original, priority: e.target.value })
        }
        className="max-w-max text-sm border-0 bg-transparent focus:outline-none"
      >
        {PRIORITY_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ),
  },
  {
    accessorKey: "assignees",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Assignees" />
    ),
    cell: ({ row }) => (
      <div className="w-[200px] truncate">{row.getValue("assignees")}</div>
    ),
  },
  // {
  //   accessorKey: "labels",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Label" />
  //   ),
  //   cell: ({ row }) => (
  //     <div className="w-[150px] truncate">{row.getValue("labels")}</div>
  //   ),
  // },
  {
    accessorKey: "created_by",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created By" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("created_by")}</div>
    ),
  },
  {
    accessorKey: "created_on",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created Date" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("created_on")}</div>
    ),
  },
  {
    accessorKey: "start_date",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Start Date" />
    ),
    cell: ({ row }) => (
      <DatePicker
        className="border-0 bg-gray-50 h-2 p-0 m-0 text-sm mt-2 max-w-max"
        date={new Date(row.getValue("start_date"))}
        onChange={(date) =>
          onUpdate({
            ...row.original,
            start_date: format(date, "yyyy-MM-dd"),
          })
        }
      />
    ),
  },
  {
    accessorKey: "due_date",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Due Date" />
    ),
    cell: ({ row }) => (
      <DatePicker
        className="border-0 bg-gray-50 h-2 p-0 m-0 text-sm mt-2 max-w-max"
        date={new Date(row.getValue("due_date"))}
        onChange={(date) =>
          onUpdate({
            ...row.original,
            due_date: format(date, "yyyy-MM-dd"),
          })
        }
      />
    ),
  },
  {
    accessorKey: "created_on",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created On" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("created_on")}</div>
    ),
  },
  {
    accessorKey: "updated_on",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Updated On" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("updated_on")}</div>
    ),
  },

  {
    accessorKey: "sub_work_item",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Sub Work Item" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("sub_work_item")}</div>
    ),
  },
];
