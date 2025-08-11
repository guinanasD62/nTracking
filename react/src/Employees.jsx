import { useEffect, useState } from "react";
import { columns } from "@/components/extra/employee/columns";
import { DataTable } from "@/components/extra/employee/data-table";
import axiosClient from "./lib/axios-client";
import moment from "moment";
import { useStateContext } from "./context/ContextProvider";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./components/ui/avatar";
import { ChevronLeft } from "lucide-react";
import { Card } from "./components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
//import { DatePicker } from "../extra/transaction-approval/date-picker";
import { DatePicker } from "../src/components/extra/transaction-approval/date-picker";
import { TimeRangePicker } from "../src/components/extra/transaction-approval/time-range-picker";
import { Label } from "./components/ui/label";
import { TimeRangeSPicker } from "./components/extra/employee/time-range,spicker";
import { Input } from "./components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import { Button } from "./components/ui/button";
import { ShiftPage } from "./components/extra/employee/shift-page";
import { ShiftList } from "./components/extra/employee/shift-list";
import { BarTableView } from "./components/extra/employee/bar-table-view";

export const getLastActivity = (act) => {
  if (act) {
    let time = act.end_time ?? act.time;
    return moment(`${act.date} ${time}`).fromNow();
  }
  return "No Activity";
};

const getLastActivityUnix = (act) => {
  if (act) {
    let time = act.end_time ?? act.time;
    return moment(`${act.date} ${time}`).unix();
  }
  return 0;
};

const getEmployeeId = (emp) => {
  if (emp.employee_id) {
    return emp.employee_id;
  }
  let zeros = 5 - emp.id.toString().length - 1;
  return `NTP${"0".repeat(zeros)}${emp.id}`;
};
const getStatusStyle = (status) => {
  switch (status) {
    case "Active":
      return "border-green-600";
    case "Away":
    case "Idle":
    case "Waiting":
      return "border-yellow-400";
    default:
      return "border-gray-300";
  }
};
const Employees = () => {
  const [data, setData] = useState({});
  const { currentTeam } = useStateContext();

  const loadEmployees = () => {
    axiosClient
      .get(`/employees/team/${currentTeam}`)
      .then(async ({ data }) => {
        let formatData = [];

        console.log("data: ", data);
        await data.data.forEach((item) => {
          formatData.push({
            id: item.id,
            firstName: item.first_name,
            lastName: item.last_name,
            shiftInfo: item.current_shift ? item.current_shift.type : "Hybrid",
            employeeId: getEmployeeId(item),
            name: `${item.first_name} ${item.last_name}`,
            status:
              item.active_status === "Waiting" ? "Idle" : item.active_status,
            online:
              item.active_status === "Active"
                ? "Now"
                : getLastActivity(item.last_activity),
            incremented: getLastActivityUnix(item.last_activity),
            img: item.user_image,
            shifts: item.shifts_list,
          });
        });

        formatData.sort((a, b) => b.incremented - a.incremented);
        console.log("formatData: ", formatData);

        setData(formatData);
      })
      .catch((err) => console.log(err));
  };
  useEffect(() => {
    loadEmployees();
  }, []);

  // const [page, setPage] = useState("1");
  const [page, setPage] = useState({ view: "1", selected: null });
  useEffect(() => {
    console.log("page: ", page);
  }, [page]);

  // const [selectedId, setselectedId] = useState("");
  return (
    <div className="hidden h-full flex-1 flex-col space-y-8 p-8 md:flex">
      {page.view === "1" ? (
        <>
          <DataTable data={data} columns={columns(setPage)} setPage={setPage} />
        </>
      ) : page.view === "2" ? (
        <>
          <ShiftPage setPage={setPage} page={page} reload={loadEmployees} />
        </>
      ) : page.view === "3" ? (
        <>
          <ShiftList
            setPage={setPage}
            page={page}
            data={page.selected}
            reload={loadEmployees}
          />
        </>
      ) : (
        <>
          <BarTableView setPage={setPage} shiftData={data} />
        </>
      )}
    </div>
  );
};

export default Employees;
