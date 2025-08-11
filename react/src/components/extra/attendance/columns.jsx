import { DataTableColumnHeader } from "./data-table-column-header";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckCircledIcon,
  CircleIcon,
  CrossCircledIcon,
  LapTimerIcon,
  QuestionMarkCircledIcon,
  SketchLogoIcon,
  TimerIcon,
} from "@radix-ui/react-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import "./../../../main.scss";
import moment from "moment";

export const statuses = [
  {
    value: "Active",
    label: "Active",
    icon: CheckCircledIcon,
  },
  {
    value: "Inactive",
    label: "Inactive",
    icon: CircleIcon,
  },
  {
    value: "Break",
    label: "Break",
    icon: QuestionMarkCircledIcon,
  },
];

export const priorities = [
  {
    label: "Low",
    value: "low",
    icon: ArrowDownIcon,
  },
  {
    label: "Medium",
    value: "medium",
    icon: ArrowRightIcon,
  },
  {
    label: "High",
    value: "high",
    icon: ArrowUpIcon,
  },
];

const getStatusStyle = (status) => {
  switch (status) {
    case "Active":
      return "border-green-600";
    case "Away":
    case "Idle":
    case "Waiting":
      return "border-yellow-400";
    default:
      return "border-none";
  }
};

const StatusIcon = ({ status }) => {
  switch (status) {
    case "Present":
      return <CheckCircledIcon className="h-6 w-6 text-green-500" />;
    case "Late":
      return <TimerIcon className="h-6 w-6 text-yellow-500" />;
    case "Undertime":
      return <LapTimerIcon className="h-6 w-6 text-yellow-500" />;
    case "Holiday":
      return <SketchLogoIcon className="h-6 w-6 text-blue-500" />;
    case "Absent":
      return <CrossCircledIcon className="h-6 w-6 text-red-500" />;
    default:
      return <CircleIcon className="h-6 w-6 text-gray-500" />;
  }
};

const getImage = (id) =>
  `${import.meta.env.VITE_API_BASE_URL}/api/employees/image/${id}`;

const sliceTime = (time) => {
  if (typeof time === "string" && time.includes(":")) {
    // Split the time string and return only HH:mm
    return time.split(":").slice(0, 2).join(":");
  }
  return "---"; // Fallback for invalid time
};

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
      let status = row.original.status;
      let firstName = row.original.firstName;
      let lastName = row.original.lastName;
      return (
        <div className="flex space-x-2 ml-4 items-center">
          <div className={`avatar ${status?.toLowerCase()}`}>
            <Avatar className={`h-10 w-10 border-2 ${getStatusStyle(status)}`}>
              <AvatarImage
                // src={getImage(row.original.employeeId)}
                // alt="Avatar"
                src={`data:image/png;base64,${row.original.user_image}`}
                alt="Base64 Image"
              />
              <AvatarFallback className="font-semi-bold">
                {`${firstName[0]}${lastName[0]}`}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex">{row.getValue("name")}</div>
        </div>
      );
    },
    enableSorting: true,
    enableHiding: false,
  },
  {
    accessorKey: "sunday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Sun"
      />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex justify-center">
          <span className="max-w-[80px] truncate font-medium"></span>
        </div>
      );
    },
  },
  {
    accessorKey: "monday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title={`Mon`}
      />
    ),
    cell: ({ row }) => {
      const status = row.getValue("monday");
      const attendance = row.original.attendance.find(
        (att) => moment(att.datein).format("dddd") === "Monday"
      );
      const timeIn = attendance ? sliceTime(attendance.timein) : "---";
      const timeOut = attendance ? sliceTime(attendance.timeout) : "---";

      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex justify-center">
            <span className="max-w-[80px] truncate font-medium">
              <StatusIcon status={status} />
            </span>
          </div>
          <div className="text-sm mt-1" style={{ marginTop: "0.7rem" }}>
            <span>
              {timeIn} - {timeOut === "Invalid date" ? "" : timeOut}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "tuesday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Tue"
      />
    ),
    cell: ({ row }) => {
      const status = row.getValue("tuesday");
      const attendance = row.original.attendance.find(
        (att) => moment(att.datein).format("dddd") === "Tuesday"
      );
      const timeIn = attendance ? sliceTime(attendance.timein) : "---";
      const timeOut = attendance ? sliceTime(attendance.timeout) : "---";

      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex justify-center">
            <span className="max-w-[80px] truncate font-medium">
              <StatusIcon status={status} />
            </span>
          </div>
          <div className="text-sm mt-1" style={{ marginTop: "0.7rem" }}>
            <span>
              {timeIn} - {timeOut === "Invalid date" ? "" : timeOut}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "wednesday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Wed"
      />
    ),
    cell: ({ row }) => {
      const status = row.getValue("wednesday");
      const attendance = row.original.attendance.find(
        (att) => moment(att.datein).format("dddd") === "Wednesday"
      );
      const timeIn = attendance ? sliceTime(attendance.timein) : "---";
      const timeOut = attendance ? sliceTime(attendance.timeout) : "---";

      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex justify-center">
            <span className="max-w-[80px] truncate font-medium">
              <StatusIcon status={status} />
            </span>
          </div>
          <div className="text-sm mt-1" style={{ marginTop: "0.7rem" }}>
            <span>
              {timeIn} - {timeOut === "Invalid date" ? "" : timeOut}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "thursday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Thu"
      />
    ),
    cell: ({ row }) => {
      const status = row.getValue("thursday");
      const attendance = row.original.attendance.find(
        (att) => moment(att.datein).format("dddd") === "Thursday"
      );
      const timeIn = attendance ? sliceTime(attendance.timein) : "---";
      const timeOut = attendance ? sliceTime(attendance.timeout) : "---";

      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex justify-center">
            <span className="max-w-[80px] truncate font-medium">
              <StatusIcon status={status} />
            </span>
          </div>
          <div className="text-sm mt-1" style={{ marginTop: "0.7rem" }}>
            <span>
              {timeIn} - {timeOut === "Invalid date" ? "" : timeOut}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "friday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Fri"
      />
    ),
    cell: ({ row }) => {
      const status = row.getValue("friday");
      const attendance = row.original.attendance.find(
        (att) => moment(att.datein).format("dddd") === "Friday"
      );
      const timeIn = attendance ? sliceTime(attendance.timein) : "---";
      const timeOut = attendance ? sliceTime(attendance.timeout) : "---";

      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex justify-center">
            <span className="max-w-[80px] truncate font-medium">
              <StatusIcon status={status} />
            </span>
          </div>
          <div className="text-sm mt-1" style={{ marginTop: "0.7rem" }}>
            <span>
              {timeIn} - {timeOut === "Invalid date" ? "" : timeOut}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "saturday",
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        className="items-center justify-around"
        title="Sat"
      />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex justify-center">
          <span className="max-w-[80px] truncate font-medium"></span>
        </div>
      );
    },
  },
];
