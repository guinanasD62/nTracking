import React, { useState } from "react";

// import { cn } from "@/lib/utils";
import { DataTableColumnHeader } from "./data-table-column-header";
import { Badge } from "@ui/badge";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckCircledIcon,
  // CheckIcon,
  // Cross1Icon,
  CrossCircledIcon,
  QuestionMarkCircledIcon,
} from "@radix-ui/react-icons";
// import { Button } from "@/components/ui/button";

import EditCategoryDialog from "./edit";
//import SendCategoryDialog from "./send-request"; // Change import statement
// import { BadgeHelp } from "lucide-react";
import CategorizationModal from "./moreInfoModal"
import {EyeOpenIcon } from '@radix-ui/react-icons';

const labels = [
  {
    value: "bug",
    label: "Bug",
  },
  {
    value: "feature",
    label: "Feature",
  },
  {
    value: "documentation",
    label: "Documentation",
  },
];

export const statuses = [
  {
    value: "Approved",
    label: "Approved",
    icon: CheckCircledIcon,
  },
  {
    value: "Pending",
    label: "Pending",
    icon: QuestionMarkCircledIcon,
  },
  {
    value: "Rejected",
    label: "Rejected",
    icon: CrossCircledIcon,
  },
];

export const priorities = [
  {
    label: "Low",
    value: "3",
    icon: ArrowDownIcon,
  },
  {
    label: "Medium",
    value: "2",
    icon: ArrowRightIcon,
  },
  {
    label: "High",
    value: "1",
    icon: ArrowUpIcon,
  },
];

// const getIconColor = (value) => {
//   switch (value) {
//     case "Approved":
//       return "text-green-500";
//     case "Pending":
//       return "text-yellow-500";
//     case "Rejected":
//       return "text-red-500";
//     default:
//       return "text-gray-500";
//   }
// };

// const handleApprove = (row) => {
//   console.log(row, "approve");
// };

// const handleReject = (row) => {
//   console.log(row, "reject");
// };

const getProductivityType = (value) => {
  switch (value) {
    case "1":
      return "Productive";
    case "0":
      return "Unproductive";
    case "2":
    default:
      return "Neutral";
  }
};

export function getColumns(currentTeam) {
const ActionCell = ({ row }) => {
  const isProductive = row.getValue("is_productive");
  const enableButtons = isProductive === 2;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewDetails = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="flex space-x-3">
      <EditCategoryDialog disabled={enableButtons} row={row} currentTeam={currentTeam}/>
      {/* <EditCategoryDialog row={row} /> */}

      <button onClick={handleViewDetails} className="btn-view-details">
      <EyeOpenIcon className="h-4 w-4 text-red-500" />
      {/* <EyeOpenIcon className="h-5 w-5" /> */}
      </button>

      {/* Modal triggered on button click */}
      <CategorizationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        data={[row.original]} // Pass the specific row data to the modal
      />
    </div>
  );
}

//export const columns = [
  return [
  {
    accessorKey: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="" />
    ),
    cell: ({ row }) => (
      <div className="hidden">{row.getValue("id")}</div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Name" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">{row.getValue("name")}</span>
        </div>
      );
    },
  },
  
  {
    accessorKey: "icon",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <img
            src={`/icons/${row.original.icon}`} // Corrected line
            className="aspect-square h-6 w-6" // Corrected class name
            alt="Icon" // Add alt attribute for accessibility
          />
        </div>
      );
    },
  },
  {
    accessorKey: "icon",
    header: () => (
      <span></span>  // Column header text
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);
      const icon = row.original.icon;  // Retrieve the icon from the row
      const abbreviation = row.getValue("abbreviation");  // Retrieve the abbreviation from the row
      return (
        <div className="flex items-center space-x-2">
          {label && <Badge variant="outline">{label.label}</Badge>}  {/* Show label if available */}
          
          {icon ? (  // If icon exists, show the icon
            <img
              src={`/icons/${icon}`}  // Correct path to the icon
              className="aspect-square h-6 w-6"  // Set icon size and maintain aspect ratio
              alt="Icon"  // Add alt attribute for accessibility
            />
          ) : (  // If no icon, show the abbreviation
            abbreviation && (  // Only show abbreviation if it exists
                          
                <div className="flex space-x-2">
                  {label && <Badge variant="outline">{label.label}</Badge>}
                  <span className="max-w-[500px] truncate">
                    {row.getValue("abbreviation")}
                  </span>
                </div>
            )
          )}
        </div>
      );
    },
  },
  
  {
    accessorKey: "header_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Header Name" />
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="flex space-x-2">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">
            {row.getValue("header_name")}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "description",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Description" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">
            {row.getValue("description")}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "is_productive",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Productive" />
    ),
    cell: ({ row }) => {
      const rawValue = row.getValue("is_productive");
      const value = parseInt(rawValue, 10);
      const label = value === 1 ? "Productive" : value === 0 ? "Unproductive" : "Neutral";
      const colorClass = value === 1 ? "text-green-500" : value === 0 ? "text-red-500" : "text-orange-500";
  
      return (
        <div className="flex items-center w-[100px]">
          <span className={colorClass}>{label}</span>
        </div>
      );
    },
  },
  
 
  {
    accessorKey: "abbreviation",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Abbreviation" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">
            {row.getValue("abbreviation")}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "reason",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Reason" />
      <div></div>
    ),
    cell: ({ row }) => (
      <div className="hidden ">
        <span className="max-w-[500px] truncate">{row.getValue("reason")}</span>
      </div>
    ),
  },
  {
    accessorKey: "edited_by",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Edited By" />
      <div></div>
    ),
    cell: ({ row }) => (
      <div className="hidden ">
        <span className="max-w-[500px] truncate">
          {row.getValue("edited_by")}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "priority_id",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Priority ID" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden ">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">
            {row.getValue("priority_id")}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Created at" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden ">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">
            {row.getValue("created_at")}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "updated_at",
    header: ({ column }) => (
      // <DataTableColumnHeader column={column} title="Updated at" />
      <div></div>
    ),
    cell: ({ row }) => {
      const label = labels.find((label) => label.value === row.original.label);

      return (
        <div className="hidden">
          {label && <Badge variant="outline">{label.label}</Badge>}
          <span className="max-w-[500px] truncate">
            {row.getValue("updated_at")}
          </span>
        </div>
      );
    },
  },

  {
    id: "actions",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Actions" />
    ),
    cell: ({ row }) => {
     return <ActionCell row={row} />     
    },
  },
];
}
