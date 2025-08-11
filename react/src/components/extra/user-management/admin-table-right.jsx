import React, { useState } from "react";
import { Loader2 } from "lucide-react";

const AdminTableRight = ({
  employees,
  handleRowClick,
  selectedEmployees,
  loading,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const rowsPerPage = 7;

  // Filter employees based on the search query
  const filteredEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pad rows to maintain consistent structure with rowsPerPage
  const visibleEmployees = [...filteredEmployees];
  while (visibleEmployees.length < rowsPerPage) {
    visibleEmployees.push({ id: `empty-${visibleEmployees.length}`, isEmpty: true });
  }

  return (
    <div>
      {/* Search Input */}
      <input
        type="text"
        placeholder="Search Name"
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
          style={{ maxHeight: `${rowsPerPage * 3}rem` }} // Dynamic height based on rowsPerPage
        >
          <table className="border-collapse border border-gray-300 w-full">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="border border-gray-300 p-2">Name</th>
                <th className="border border-gray-300 p-2">Description</th>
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
                    <td className="border border-gray-300 p-2">
                      {employee.description || "N/A"}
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

export default AdminTableRight;
