// /recent-activity-table/columns.tsx
import moment from 'moment';
import { DataTableColumnHeader } from "./data-table-column-header";
// {
//   full_name: "Diana Rose Guinanas",
//   display_name: "dguinanas",
//   account_type: "Admin ^",
//   joining_date: "April 24, 2025",
// },
export const columns = (roles) => [
  {
    accessorKey: "full_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Full Name" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("full_name")}</div>
    ),
  },
  {
    accessorKey: "display_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Display Name" />
    ),
    cell: ({ row }) => (
      <div className="w-[200px] truncate">{row.getValue("display_name")}</div>
    ),
  },
  // {
  //   accessorKey: "account_type",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Account Type" />
  //   ),
  //   cell: ({ row }) => <div>{row.getValue("account_type")}</div>,
  // },
  {
    accessorKey: "account_type",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Account Type" />
    ),
    cell: ({ row, column }) => {
      // Get the current value of the account_type field
      const currentValue = row.getValue("account_type");

      return (
        <select
          value={currentValue} // Set the selected value
          onChange={(e) => {
            // You can implement logic to update the account_type
            const newValue = e.target.value;
            // For example, make an API call or update the state
            // Update the row data
            column.setValue(newValue);
          }}
          className="p-2 bg-gray-50"
        >
          {roles.length === 0 ? (
            <option>Loading...</option>
          ) : (
            roles.map((role) => (
              <option key={role.id} value={role.name}>
                {role.name}
              </option>
            ))
          )}
        </select>
      );
    },
  },

  {
    accessorKey: "joining_date",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Joining Date" />
    ),
    cell: ({ row }) => <div>{moment(row.getValue("joining_date")).format('MMMM DD, YYYY')}</div>,
  },
  // {
  //   accessorKey: "status",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Status" />
  //   ),
  //   cell: ({ row }) => {
  //     const status = row.getValue("status");
  //     return (
  //       <span
  //         className={
  //           status === "Done"
  //             ? "text-green-600 font-semibold"
  //             : "text-yellow-600 font-semibold"
  //         }
  //       >
  //         {status}
  //       </span>
  //     );
  //   },
  // },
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
