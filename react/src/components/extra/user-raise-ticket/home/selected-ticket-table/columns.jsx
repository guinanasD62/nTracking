import { useState } from "react";
import { format } from "date-fns";
import { DatePicker } from "@/components/extra/date-picker";
import { DataTableColumnHeader } from "./data-table-column-header";

// Updated columns based on the API response structure
export const columns = (onUpdate) => [
  {
    accessorKey: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ticket ID" />
    ),
    cell: ({ row }) => <div className="truncate">{row.getValue("id")}</div>,
  },
  {
    accessorKey: "subject", // Subject instead of work_item
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("subject")}</div> // Display subject
    ),
  },
  {
    accessorKey: "status", // This should match the field name in your data
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => (
      <div className="truncate">
        {/* {STATUS_MAP[row.getValue("status")] || "Unknown"} */}
        {row.getValue("status")}
      </div>
    ),
  },
  {
    accessorKey: "date_created", // Corrected to date_created
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created Date" />
    ),
    cell: ({ row }) => {
      const dateCreated = row.getValue("date_created");
      const formattedDate = dateCreated;
      //  format(new Date(dateCreated), "yyyy-MM-dd")
      // : "N/A"; // Default if the date is invalid
      return <div className="truncate">{formattedDate}</div>;
    },
  },
];
