import React, { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
import axiosClient from "@/lib/axios-client";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const AdminTableLeft = ({
  employees,
  handleRowClick,
  selectedEmployees,
  loading,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [updatedEmployees, setUpdatedEmployees] = useState([]);
  const rowsPerPage = 7;

  useEffect(() => {
    setUpdatedEmployees(employees);
  }, [employees]);

  const handleEmailToggle = async (id, currentValue) => {
    const toggledValue = !currentValue;

    try {
      await axiosClient.put(`/managerteamaccessemailnotif/${id}/${toggledValue}`);
      setUpdatedEmployees((prev) =>
        prev.map((emp) =>
          emp.managerteamaccessid === id ? { ...emp, emailnotif: toggledValue } : emp
        )
      );
    } catch (err) {
      console.error("Error updating emailnotif", err);
    }
  };

  const filteredEmployees = updatedEmployees.filter((employee) =>
    employee.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const visibleEmployees = [...filteredEmployees];
  while (visibleEmployees.length < rowsPerPage) {
    visibleEmployees.push({ id: `empty-${visibleEmployees.length}`, isEmpty: true });
  }

  return (
    <div>
      <input
        type="text"
        placeholder="Search Name"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="mb-2 border rounded p-1 w-full"
      />

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : (
        <div
          className="overflow-y-auto border border-gray-300 rounded"
          style={{ maxHeight: `${rowsPerPage * 3}rem` }}
        >
          <table className="border-collapse border border-gray-300 w-full">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="border border-gray-300 p-2">Name</th>
                <th className="border border-gray-300 p-2">Email Notification</th>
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
                      selectedEmployees.includes(employee.id) ? "bg-blue-100" : ""
                    }`}
                    onClick={() => handleRowClick(employee.id)}
                  >
                    <td className="border border-gray-300 p-2">{employee.name}</td>
                    <td className="border border-gray-300 p-2 text-center">
                      <Switch
                        id="airplane-mode"
                        checked={employee.emailnotif}
                        onCheckedChange={() =>
                          handleEmailToggle(employee.managerteamaccessid, employee.emailnotif)
                        }
                        onClick={(e) => e.stopPropagation()}
                      />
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

export default AdminTableLeft;
