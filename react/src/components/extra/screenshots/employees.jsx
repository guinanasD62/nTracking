import { useState } from "react";
import { useEffect } from "react";
import axiosClient from "@/lib/axios-client";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Fullscreen, Tv2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useStateContext } from "@/context/ContextProvider";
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
export function EmployeeLists({ employeesdata, onselectempid }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [employees, setEmployees] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    const combined = employeesdata.map((emp) => ({
      ...emp,
      name: `${emp.first_name} ${emp.last_name}`,
    }));
    setEmployees(combined);
  }, [employeesdata]);

  const [intervalErrors, setIntervalErrors] = useState({}); // { [empId]: "error message" }
  const MIN_MINUTES = 30;
  const MAX_MINUTES = 240;
  const secondsToMinutes = (sec) => Math.floor(sec / 60);
  const minutesToSeconds = (min) => min * 60;

  const handleToggle = async (id, currentValue) => {
    const employee = employees.find((emp) => emp.id === id);
    const toggledValue = !currentValue;
    const needsDefaultInterval =
      toggledValue && (!employee.scinterval || employee.scinterval === 0);

    const updated = employees.map((emp) =>
      emp.id === id
        ? {
            ...emp,
            scbool: toggledValue,
            scinterval: needsDefaultInterval
              ? minutesToSeconds(MIN_MINUTES)
              : emp.scinterval,
          }
        : emp
    );
    setEmployees(updated);

    try {
      await axiosClient.put(`/employeesscreenshot/${id}`, {
        scbool: toggledValue,
        ...(needsDefaultInterval && {
          scinterval: minutesToSeconds(MIN_MINUTES),
        }),
      });
    } catch (err) {
      console.error("Error updating scbool", err);
    }
  };

  const handleIntervalChange = (id, value) => {
    // value is string from input, parse to int
    console.log("value: ", value);

    const val = parseInt(value);
    if (value === "" || value === null || isNaN(val)) {
      // Show minimum error if empty or invalid
      setIntervalErrors((prev) => ({
        ...prev,
        [id]: `Minimum is ${MIN_MINUTES} minutes.`,
      }));
      return; // don't update employees state in this case
    }
    // Update the scinterval in employees state as minutes converted to seconds if valid
    if (!isNaN(val)) {
      const updated = employees.map((emp) =>
        emp.id === id ? { ...emp, scinterval: minutesToSeconds(val) } : emp
      );
      setEmployees(updated);

      // Validate range and set error message accordingly
      if (val < MIN_MINUTES) {
        setIntervalErrors((prev) => ({
          ...prev,
          [id]: `Minimum is ${MIN_MINUTES} minutes.`,
        }));
      } else if (val > MAX_MINUTES) {
        setIntervalErrors((prev) => ({
          ...prev,
          [id]: `Maximum is ${MAX_MINUTES} minutes.`,
        }));
      } else {
        setIntervalErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[id];
          return newErrors;
        });
      }
    } else {
      // If not a number, remove error and don't update interval
      setIntervalErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };
  const handleIntervalBlur = async (id, value) => {
    const val = parseInt(value);

    if (!isNaN(val) && val >= MIN_MINUTES && val <= MAX_MINUTES) {
      try {
        await axiosClient.put(`/employeesscreenshot/${id}`, {
          scinterval: minutesToSeconds(val),
        });
      } catch (err) {
        console.error("Error updating scinterval", err);
      }
    }
  };

  const filtered = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginatedData = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const [hovered, setHovered] = useState(false);

  return (
    <>
      <div className="p-4">
        {/* 🔍 Search */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="Search by name..."
            className="border p-2 rounded w-1/3"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* 📋 Table */}
        <table className="table-auto w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left">Name</th>
              <th className="border p-2 text-center">SC Enabled</th>
              <th className="border p-2 text-center">SC Interval (min)</th>
              <th className="border p-2 text-center">Screen Shots</th>
              <th className="border p-2 text-center">Live Stream</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((emp) => {
              const intervalInMinutes = emp.scinterval
                ? secondsToMinutes(emp.scinterval)
                : "";
              return (
                <tr key={emp.id}>
                  <td className="border p-2">
                    {/* {emp.name} */}
                    <div className="flex space-x-2 ml-4 items-center">
                      {/* {label && <Badge variant="outline">{label.label}</Badge>} */}
                      <div
                        className={`avatar ${emp.active_status.toLowerCase()}`}
                      >
                        <Avatar
                          className={`h-10 w-10 border-2 ${getStatusStyle(
                            emp.active_status
                          )}`}
                        >
                          <AvatarImage
                            // src={`/images/${row.original.id}.png`}
                            // alt="Avatar"
                            src={`data:image/png;base64,${emp.user_image}`}
                            alt="Base64 Image"
                          />
                          <AvatarFallback className="font-semi-bold">
                            {`${emp.first_name[0]}${emp.last_name[0]}`}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <span className="max-w-[500px] truncate font-medium">
                        {emp.name}
                      </span>
                    </div>
                  </td>
                  <td className="border p-2 text-center">
                    {/* <input
                  type="checkbox"
                  checked={emp.scbool}
                  onChange={() => handleToggle(emp.id, emp.scbool)}
                /> */}
                    <Switch
                      id="airplane-mode"
                      checked={emp.scbool}
                      onCheckedChange={() => handleToggle(emp.id, emp.scbool)}
                    />
                  </td>
                  {/* <td className="border p-2 text-center">
                    <input
                      type="number"
                      value={emp.scinterval}
                      min={1800}
                      max={14400}
                      onChange={(e) => {
                        const updated = employees.map((item) =>
                          item.id === emp.id
                            ? { ...item, scinterval: e.target.value }
                            : item
                        );
                        setEmployees(updated);
                      }}
                      onBlur={(e) => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val) && val >= 1800 && val <= 14400) {
                          handleIntervalChange(emp.id, val); 
                        }
                      }}
                      className="w-24 border rounded px-1 py-0.5 text-center"
                    />
                  </td> */}
                  <td className="border p-2 text-center">
                    <input
                      type="number"
                      value={intervalInMinutes}
                      min={MIN_MINUTES}
                      max={MAX_MINUTES}
                      onChange={(e) => {
                        const val = e.target.value;
                        // Update state with minutes, but as string because user may partially type
                        // We use handleIntervalChange to update employees state and errors
                        handleIntervalChange(emp.id, val);
                      }}
                      onBlur={(e) => {
                        handleIntervalBlur(emp.id, e.target.value);
                      }}
                      className="w-24 border rounded px-1 py-0.5 text-center"
                    />
                    {intervalErrors[emp.id] && (
                      <p className="text-red-600 text-xs mt-1">
                        {intervalErrors[emp.id]}
                      </p>
                    )}
                  </td>
                  <td className="border p-2 text-center">
                    {/* <Button
                  onClick={() => onselectempid(emp.id, "SC", emp)}
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                  variant="outline"
                >
                  {hovered ? (
                    <img
                      src="/icons/camerahover.gif"
                      alt="Preview"
                      className="w-8 h-8"
                    />
                  ) : (
                    // <Fullscreen className="w-6 h-6" />
                    <img
                      src="/icons/camerahover2.png"
                      alt="Preview"
                      className="w-8 h-8"
                    />
                  )}
                </Button> */}

                    <Button onClick={() => onselectempid(emp.id, "SC", emp)}>
                      <Fullscreen className="w-6 h-6" />
                    </Button>
                  </td>

                  <td className="border p-2 text-center">
                    <Button onClick={() => onselectempid(emp.id, "LS", emp)}>
                      <Tv2 />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* 🔢 Pagination */}
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => changePage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => changePage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
