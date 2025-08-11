import { DataTableColumnHeader } from "./data-table-column-header";

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  return parts.join(" ");
}

export const columns = () => [
  // { accessorKey: "employee_name", header: "Employee Name" },
  // { accessor: "duration", header: "Duration", cell: ({row}) => formatDuration(row.getValue("duration")), },
  {
    accessorKey: "employee_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Employee Name" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px]">{row.getValue("employee_name")}</div>
    ),
  },
  {
    accessorKey: "app_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="App Name" />
    ),
  },
  {
    accessorKey: "date",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Date" />
    ),
  },
  {
    accessorKey: "time",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Start Time" />
    ),
  },
  {
    accessorKey: "end_time",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="End Time" />
    ),
  },
  {
    accessorKey: "duration",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Duration" />
    ),
    cell: ({row}) => {
      const secs = row.getValue("duration");
        return (
          <div>
            {formatDuration(secs)}
          </div>
        )
      
    }
  },
  // {
  //   accessorKey: "status",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Status" />
  //   ),
  // },
  // {
  //   accessorKey: "description",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Description" />
  //   ),
  //   cell: ({ row }) => (
  //     <div className="max-w-[300px] truncate">{row.getValue("description")}</div>
  //   ),
  // },
];
