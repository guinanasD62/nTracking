import { useState } from "react";
import { FaRegEye } from "react-icons/fa";
import { TbEyeClosed } from "react-icons/tb";
import { DataTableColumnHeader } from "./data-table-column-header";

const PasswordCell = ({ value }) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <div className="flex items-center space-x-2">
      <div className="w-[150px] truncate">
        {isPasswordVisible ? value : "*****"}
      </div>
      <div className="cursor-pointer" onClick={togglePasswordVisibility}>
        {isPasswordVisible ? (
          <FaRegEye className=" text-[#e11d48] h-4 w-4" />
        ) : (
          <TbEyeClosed className="text-gray-500 h-4 w-4" />
        )}
      </div>
    </div>
  );
};

export const columns = () => [
  {
    accessorKey: "id", // Ticket Number (ID)
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tenant ID" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("id")}</div>
    ),
  },
  {
    accessorKey: "name", // Tenant Name
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tenant Name" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("name")}</div>
    ),
  },
  {
    accessorKey: "code", // Tenant Code (Optional)
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tenant Code" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("code")}</div>
    ),
  },
  {
    accessorKey: "employee_count", // Employee Count
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Employee Count" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("employee_count")}</div>
    ),
  },
  {
    accessorKey: "database", // Database Name
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Database" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("database")}</div>
    ),
  },
  {
    accessorKey: "db_username", // DB Username (Optional)
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="DB Username" />
    ),
    cell: ({ row }) => (
      <div className="w-[150px] truncate">{row.getValue("db_username")}</div>
    ),
  },
  {
    accessorKey: "db_password", // DB Password
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="DB Password" />
    ),
    cell: ({ row }) => {
      const password = row.getValue("db_password");
      return <PasswordCell value={password} />;
    },
  },
  {
    accessorKey: "created_at", // Created on
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created on" />
    ),
    cell: ({ row }) => {
      const createdAt = row.getValue("created_at");
      const date = new Date(createdAt); // Convert string to Date object
      const formattedDate = date.toLocaleDateString(); // Get the date in YYYY-MM-DD format (default locale format)
      return <div>{formattedDate}</div>;
    },
  },
];
