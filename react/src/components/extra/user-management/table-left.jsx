import React, { useState, useContext, useEffect } from "react";
import Select from "react-select";
import { Loader2 } from "lucide-react";
import { useStateContext } from "@/context/ContextProvider";

const TableLeft = ({
  employees,
  departmentOptions,
  selectedDepartment,
  setSelectedDepartment,
  handleRowClick,
  selectedEmployees,
  loading,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const rowsPerPage = 7;

  const { currentTeam } = useStateContext();

  useEffect(() => {
    if (currentTeam) {
      setSelectedDepartment(currentTeam);
    }
  }, [currentTeam, setSelectedDepartment]);

  // Filter employees based on the search query
  const filteredEmployees = employees.filter((employee) =>
    `${employee.first_name} ${employee.last_name} ${employee.employee_id}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // Pad rows to match rowsPerPage when filtered employees are fewer
  const visibleEmployees = [...filteredEmployees];
  while (visibleEmployees.length < rowsPerPage) {
    visibleEmployees.push({ id: `empty-${visibleEmployees.length}`, isEmpty: true });
  }

  // Selected department for react-select
  const selectedDepartmentObject = departmentOptions.find(
    (dept) => dept.id === selectedDepartment
  );

  return (
    <div>
      {/* Department Selector */}
      <div className="mb-2">
        <Select
          options={departmentOptions.map((dept) => ({
            value: dept.id,
            label: dept.name,
          }))}
          value={
            selectedDepartmentObject
              ? { value: selectedDepartmentObject.id, label: selectedDepartmentObject.name }
              : null
          }
          onChange={(selectedOption) =>
            setSelectedDepartment(selectedOption.value)
          }
          placeholder={selectedDepartmentObject?.name || "Select Department"}
          styles={{
            control: (base) => ({
              ...base,
              borderRadius: "8px",
              borderColor: "#D1D5DB",
              boxShadow: "none",
              "&:hover": { borderColor: "#60A5FA" },
            }),
          }}
        />
      </div>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search Employee Name"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="mb-2 border rounded p-1 w-full"
      />

      {/* Table or Loader */}
      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : (
        <div
          className="overflow-y-auto border border-gray-300 rounded"
          style={{ maxHeight: `${rowsPerPage * 3}rem` }} // Dynamic height for rowsPerPage
        >
          <table className="border-collapse border border-gray-300 w-full">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="border border-gray-300 p-2">Employee ID</th>
                <th className="border border-gray-300 p-2">Name</th>
              </tr>
            </thead>
            <tbody>
              {visibleEmployees.map((employee, index) =>
                employee.isEmpty ? (
                  <tr key={`empty-row-${index}`}>
                    <td className="border border-gray-300 p-2">&nbsp;</td>
                    <td className="border border-gray-300 p-2">&nbsp;</td>
                  </tr>
                ) : (
                  <tr
                    key={employee.id}
                    className={`cursor-pointer hover:bg-gray-200 ${
                      selectedEmployees.includes(employee.employee_id)
                        ? "bg-blue-100"
                        : ""
                    }`}
                    onClick={() => handleRowClick(employee.employee_id)}
                  >
                    <td className="border border-gray-300 p-2">
                      {employee.employee_id || "N/A"}
                    </td>
                    <td className="border border-gray-300 p-2">
                      {employee.first_name} {employee.last_name}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TableLeft;
