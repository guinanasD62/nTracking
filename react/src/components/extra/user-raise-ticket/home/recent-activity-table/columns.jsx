import { DataTableColumnHeader } from "./data-table-column-header";

export const columns = () => [
  {
    accessorKey: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ticket Number" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("id")}</div>
    ),
  },
  {
    accessorKey: "project_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Project Name" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("project_name")}</div>
    ),
  },
  {
    accessorKey: "work_item_title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Work Item Title" />
    ),
    cell: ({ row }) => (
      <div className="w-[200px] truncate">
        {row.getValue("work_item_title")}
      </div>
    ),
  },
  {
    accessorKey: "created_by",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created by" />
    ),
    cell: ({ row }) => (
      <div className="w-[200px] truncate">
        {row.getValue("created_by")}
      </div>
    ),
  },
  {
    accessorKey: "updated_at",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Updated" />
    ),
    cell: ({ row }) => <div>{row.getValue("updated_at")}</div>,
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("status");
      return (
        <span
          className={
            status === "Done"
              ? "text-green-600 font-semibold"
              : "text-yellow-600 font-semibold"
          }
        >
          {status}
        </span>
      );
    },
  },
];

// Dummy data
// export const data = [
//   {
//     project_name: "Ntrac",
//     work_item_title: "nTrac sample",
//     updated_at: "2 days ago",
//     status: "Pending",
//   },
//   {
//     project_name: "Ntrac-1",
//     work_item_title: "nTrac Dashboard",
//     updated_at: "1 day ago",
//     status: "Done",
//   },
// ];
