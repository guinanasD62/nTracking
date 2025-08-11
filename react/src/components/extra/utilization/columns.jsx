import { DataTableColumnHeader } from "./data-table-column-header";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckCircledIcon,
  CircleIcon,
  CrossCircledIcon,
  QuestionMarkCircledIcon,
  SketchLogoIcon
} from "@radix-ui/react-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import "./../../../main.scss";
import { PopoverHelper } from "@/components/layout/popover-helper";
import { Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

// List of predefined  statuses with associated icons
export const statuses = [
  { value: "Active", label: "Active", icon: CheckCircledIcon },
  { value: "Inactive", label: "Inactive", icon: CircleIcon },
  { value: "Break", label: "Break", icon: QuestionMarkCircledIcon },
];

// Priority levels for tasks or statuses
export const priorities = [
  { label: "Low", value: "low", icon: ArrowDownIcon },
  { label: "Medium", value: "medium", icon: ArrowRightIcon },
  { label: "High", value: "high", icon: ArrowUpIcon },
];

// Return border color based on employee status
const getStatusStyle = (status) => {
  switch (status) {
    case "Active": return "border-green-600";
    case "Away":
    case "Idle":
    case "Waiting": return "border-green-400";
    default: return "border-none";
  }
};

// SVG spinner used for pending status
export const LoadingSpinner = ({ className }) => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={cn("animate-spin", className)}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );

 // Icon displayed depending on a specific status
const StatusIcon = ({ status }) => {
  if (!status) 
    return <span className="text-gray-500 text-lg font-medium">00:00</span>;
  switch (status) {
    case "Holiday": 
      return <SketchLogoIcon className="h-8 w-8 text-blue-500" />;
    case "Absent": 
      return <CrossCircledIcon className="h-8 w-8 text-red-300" />;
    case "Pending": 
      return <LoadingSpinner className="h-8 w-8 text-slate-600" />;
    default: 
      return <span className="text-gray text-lg font-medium">{status}</span>;
  }
};

// Generate image URL for employee avatar
const getImage = (id) => 
  `${import.meta.env.VITE_API_BASE_URL}/api/employees/image/${id}`;

// Render logic for a single day's cell showing time and progres
const renderDayCell = (row, day) => {
  const status = row.getValue(day);

  // Check if status is in HH:mm format
  const isTimeFormat = /^\d{2}:\d{2}$/.test(status);
  if (!isTimeFormat) {
    return (
      <div className="flex flex-col items-center text-center leading-tight">
        <span className="text-sm font-medium text-gray">{status || "N/A"}</span>
      </div>
    );
  }

  const [hh, mm] = status.split(":").map(Number);
  const totalMinutes = hh * 60 + mm;

  const productiveMinutes = Math.min(totalMinutes, 480); // Assume max productive 8 hours
  const neutralMinutes = Math.max(0, totalMinutes - productiveMinutes);

  const productivePercent = (productiveMinutes / 480) * 100;
  const neutralPercent = (neutralMinutes / 480) * 100;

  const showCheckIcon = productiveMinutes >= 480;

  return (
    <div className="flex flex-col items-center text-center leading-tight w-full">
      <span className="text-sm font-medium text-gray">
        {showCheckIcon && (
          <CheckCircledIcon className="inline h-4 w-4 mr-1 text-green-600" />
        )}
        {status}
      </span>

        {/* Progress Bar with Individual Tooltips */}
      <TooltipProvider>
        <div className="w-full h-3 rounded-lg bg-green-200 mt-2 overflow-hidden flex shadow-sm cursor-pointer">
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="bg-green-500 h-full"
                style={{ width: `${productivePercent}%` }}
              />
            </TooltipTrigger>
            <TooltipContent className="text-xs text-green-600 font-medium">
              Productive: {Math.floor(productiveMinutes / 60)}h {productiveMinutes % 60}m
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="bg-gray-200 h-full"
                style={{ width: `${neutralPercent}%` }}
              />
            </TooltipTrigger>
            <TooltipContent className="text-xs text-gray-600 font-medium">
              Neutral: {Math.floor(neutralMinutes / 60)}h {neutralMinutes % 60}m
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>

        {/* Time Labels Below Bar */}
        <div className="w-full flex justify-between text-xs text-gray-600 mt-1 px-1">
          <span>
            {Math.floor(productiveMinutes / 60)}h {productiveMinutes % 60}m
          </span>
          <span>
            {Math.floor(neutralMinutes / 60)}h {neutralMinutes % 60}m
          </span>
        </div>

    </div>
      
  );
};


// Main export: configuration for table columns
export const columns = () => [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Employees"
      />
    ),
    cell: ({ row }) => {
      const status = row.original.status;
      const { first, last, id } = row.original.employee;
      const initials = `${first[0]}${last[0]}`;
      const name = row.original.name;
      return (
        <div className="flex space-x-2 max-w-80 ml-4 items-center">
          <div className={`avatar ${status?.toLowerCase()}`}>
            <Avatar className={`h-10 w-10 border-2 ${getStatusStyle(status)}`}>
              <AvatarImage
                // src={`/images/${row.original.employeeId}.png`}
                // src={getImage(id)}
                // alt="Avatar"
                src={`data:image/png;base64,${row.original.img}`}
                alt="Base64 Image"
              />
              <AvatarFallback className="font-semi-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex">{name}</div>
        </div>
      );
    },
    enableSorting: true,
    enableHiding: false,
  },
  ...[
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ].map((day) => ({
    accessorKey: day,
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title={day.charAt(0).toUpperCase() + day.slice(1, 3)}
      />
    ),
    cell: ({ row }) => renderDayCell(row, day),
  })
),
  
];