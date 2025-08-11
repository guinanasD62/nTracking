import React, { useState, useEffect } from "react";
import TableLeft from "../src/components/extra/user-management/table-left";
import TableRight from "../src/components/extra/user-management/table-right";
import AdminTableLeft from "../src/components/extra/user-management/admin-table-left";
import AdminTableRight from "../src/components/extra/user-management/admin-table-right";
import axiosClient from "@/lib/axios-client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStateContext } from "@/context/ContextProvider";
import AddTeamModal from "@/components/extra/user-management/addTeamModal";

const UserManagement = () => {
  const { user } = useStateContext();
  const [activeTab, setActiveTab] = useState("user-management");
  const [departments, setDepartments] = useState([]);
  const [leftEmployees, setLeftEmployees] = useState([]);
  const [rightEmployees, setRightEmployees] = useState([]);
  const [adminTeamsLeft, setAdminTeamsLeft] = useState([]);
  const [adminTeamsRight, setAdminTeamsRight] = useState([]);
  const [leftDepartment, setLeftDepartment] = useState("");
  const [rightDepartment, setRightDepartment] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [loadingLeft, setLoadingLeft] = useState(false);
  const [loadingRight, setLoadingRight] = useState(false);
  const [loadingAdminTeamsLeft, setLoadingAdminTeamsLeft] = useState(false);
  const [loadingAdminTeamsRight, setLoadingAdminTeamsRight] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employeeToMove, setEmployeeToMove] = useState(null);
  const [targetDepartment, setTargetDepartment] = useState(null);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [modalAction, setModalAction] = useState(""); 
  const [isAddTeamModalOpen, setIsAddTeamModalOpen] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: "", description: "", manager_id: user?.id });


  // Fetch department list from /teams API
  const fetchDepartments = async () => {
    try {
      const response = await axiosClient.get("/teams");
      const departmentList = response.data.data;
      setDepartments(departmentList);

      // Set default selected departments
      if (departmentList.length > 0) {
        setLeftDepartment(departmentList[0].id);
        setRightDepartment(departmentList[1]?.id || departmentList[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch departments:", error);
    }
  };

  // Fetch employees for a specific department
  const fetchEmployeesByDepartment = async (teamId) => {
    try {
      const response = await axiosClient.get(`/all-employees/${teamId}`);
      return response.data.data || [];
    } catch (error) {
      console.error("Failed to fetch employees:", error);
      return [];
    }
  };
  
  // Fetch admin teams for left table
  const fetchAdminTeamsLeft = async () => {
    setLoadingAdminTeamsLeft(true);
    try {
      const response = await axiosClient.get("/teams");
      setAdminTeamsLeft(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch admin teams for left:", error);
    } finally {
      setLoadingAdminTeamsLeft(false);
    }
  };
   // Fetch all teams for right table
   const fetchAdminTeamsRight = async () => {
    setLoadingAdminTeamsRight(true);
    try {
      const response = await axiosClient.get("/allTeams");
      setAdminTeamsRight(response.data.data[0] || []);
    } catch (error) {
      console.error("Failed to fetch admin teams for right:", error);
    } finally {
      setLoadingAdminTeamsRight(false);
    }
  };
   // Add a new team
   const handleAddTeam = async () => {
    if (!newTeam.name || !newTeam.manager_id) {
      alert("Please provide both a team name and select a manager.");
      return;
    }

    try {
      await axiosClient.post("/teams", {
        name: newTeam.name,
        description: newTeam.description,
        manager_id: newTeam.manager_id,
      });
      setIsAddTeamModalOpen(false);
      setNewTeam({ name: "", description: "", manager_id: null });
      fetchAdminTeamsRight();
      fetchAdminTeamsLeft();
    } catch (error) {
      console.error("Failed to add team:", error);
      alert("Failed to add team. Please try again.");
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchAdminTeamsLeft();
    fetchAdminTeamsRight();
  }, []);

  // Add team to the manager
  const addTeamToManager = async (teamId) => {
    try {
      await axiosClient.post("/manager-team/add", {
        manager_id: user?.id, 
        team_id: teamId,
      });
      await fetchAdminTeamsLeft();
      await fetchAdminTeamsRight();
    } catch (error) {
      console.error(`Failed to add team ${teamId}:`, error.response?.data || error.message);
    }
  };

  // Remove team from the manager
  const removeTeamFromManager = async (teamId) => {
    try {
      await axiosClient.delete("/manager-team/remove", {
        data: {
          manager_id: user.id, 
          team_id: teamId,
        },
      });
      await fetchAdminTeamsLeft();
      await fetchAdminTeamsRight();
    } catch (error) {
      console.error(`Failed to remove team ${teamId}:`, error.response?.data || error.message);
    }
  };
   // Handle adding or removing teams
  const handleAction = () => {
    if (modalAction === "add") {
      selectedTeams.forEach((teamId) => addTeamToManager(teamId));
    } else if (modalAction === "remove") {
      selectedTeams.forEach((teamId) => removeTeamFromManager(teamId));
    }
    setSelectedTeams([]); // Clear selection after action
    setIsModalOpen(false);
  };

  // Open modal for confirmation
  const confirmAction = (action) => {
    setModalAction(action);
    setIsModalOpen(true);
  };



  // Load employees for the left table
  const loadLeftEmployees = async () => {
    setLoadingLeft(true);
    const employees = await fetchEmployeesByDepartment(leftDepartment);
    setLeftEmployees(employees);
    setLoadingLeft(false);
  };

  // Load employees for the right table
  const loadRightEmployees = async () => {
    setLoadingRight(true);
    const employees = await fetchEmployeesByDepartment(rightDepartment);
    setRightEmployees(employees);
    setLoadingRight(false);
  };

  // Open modal for confirmation
  const confirmMoveEmployee = (employeeId, departmentId) => {
    const employee = [...leftEmployees, ...rightEmployees].find(
      (emp) => emp.employee_id === employeeId
    );
    const department = departments.find((dept) => dept.id === departmentId);

    setEmployeeToMove(employee);
    setTargetDepartment(department);
    setIsModalOpen(true);
  };

  // Move employee to another department
  const moveEmployee = async () => {
    if (employeeToMove && targetDepartment) {
      // Close the modal immediately
      setIsModalOpen(false);

      try {
        await axiosClient.put("/update-employee-team", {
          employee_id: employeeToMove.employee_id,
          team_id: targetDepartment.id,
        });
        // Refresh tables in the background
        loadLeftEmployees();
        loadRightEmployees();
        setSelectedEmployees([]);
      } catch (error) {
        console.error("Failed to update employee team:", error);
      }
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (leftDepartment) {
      loadLeftEmployees();
    }
  }, [leftDepartment]);

  useEffect(() => {
    if (rightDepartment) {
      loadRightEmployees();
    }
  }, [rightDepartment]);

  return (
    <div className="p-8">
      {/* Page Title */}
      <h1 className="text-2xl font-bold text-left mb-4">Management</h1>

      {/* Tabs Switcher */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="user-management">User Management</TabsTrigger>
          <TabsTrigger value="admin-management">Team Management</TabsTrigger>
        </TabsList>
      </Tabs>
       {/* Conditionally Render Add Team Button */}
    {activeTab === "admin-management" && (
      <div className="flex justify-end mb-4">
        <Button
          className="px-4 py-2 rounded "
          onClick={() => setIsAddTeamModalOpen(true)}
        >
          Add Team
        </Button>
      </div>
    )}

      {/* Tab Content */}
      {activeTab === "user-management" && (
        <div className="flex space-x-8 items-center mt-8">
          <div className="w-1/2">
            <TableLeft
              employees={leftEmployees}
              departmentOptions={departments}
              selectedDepartment={leftDepartment}
              setSelectedDepartment={setLeftDepartment}
              handleRowClick={(id) => setSelectedEmployees([id])}
              selectedEmployees={selectedEmployees}
              loading={loadingLeft}
            />
          </div>

          <div className="flex flex-col items-center justify-center space-y-4">
            <Button
              className="w-8 h-8 flex items-center justify-center text-white rounded hover:bg-gray-300"
              onClick={() =>
                selectedEmployees.forEach((id) =>
                  confirmMoveEmployee(id, rightDepartment)
                )
              }
            >
              &gt;
            </Button>
            <Button
              className="w-8 h-8 flex items-center justify-center text-white rounded hover:bg-gray-300"
              onClick={() =>
                selectedEmployees.forEach((id) =>
                  confirmMoveEmployee(id, leftDepartment)
                )
              }
            >
              &lt;
            </Button>
          </div>

          <div className="w-1/2">
            <TableRight
              employees={rightEmployees}
              departmentOptions={departments}
              selectedDepartment={rightDepartment}
              setSelectedDepartment={setRightDepartment}
              handleRowClick={(id) => setSelectedEmployees([id])}
              selectedEmployees={selectedEmployees}
              loading={loadingRight}
            />
          </div>
        </div>
      )}

{activeTab === "admin-management" && (
        <div className="flex space-x-8 items-center mt-4">
          <div className="w-1/2">
            <AdminTableLeft
              employees={adminTeamsLeft}
              handleRowClick={(id) => setSelectedTeams([id])}
              selectedEmployees={selectedTeams}
              loading={loadingAdminTeamsLeft}
            />
          </div>

           {/* Buttons for Adding/Removing Teams */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <Button
            className="w-8 h-8 flex items-center justify-center text-white rounded hover:bg-gray-300"
            onClick={() => confirmAction("add")}
          >
            &lt;
          </Button>
          <Button
            className="w-8 h-8 flex items-center justify-center text-white rounded hover:bg-gray-300"
            onClick={() => confirmAction("remove")}
          >
            &gt;
          </Button>
        </div>

          <div className="w-1/2">
          <AdminTableRight
              employees={adminTeamsRight}
              handleRowClick={(id) => setSelectedTeams([id])}
              selectedEmployees={selectedTeams}
              loading={loadingAdminTeamsRight}
            />
             {/* Add Team Modal */}
    <AddTeamModal
      isOpen={isAddTeamModalOpen}
      onClose={() => setIsAddTeamModalOpen(false)}
      onSubmit={handleAddTeam}
      newTeam={newTeam}
      setNewTeam={setNewTeam}
    />
          </div>
        </div>
      )}

{activeTab === "user-management" && (
  <>
    {/* Confirmation Modal for User Management */}
    {isModalOpen && (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-6 rounded shadow-lg w-96">
          <h2 className="text-lg font-semibold mb-4">Confirm Transfer</h2>
          <p className="mb-6">
            Are you sure you want to transfer{" "}
            <span className="font-bold">
              {employeeToMove?.first_name} {employeeToMove?.last_name}
            </span>{" "}
            to the{" "}
            <span className="font-bold">{targetDepartment?.name}</span>{" "}
            department?
          </p>
          <div className="flex justify-end space-x-4">
            <Button
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              onClick={() => setIsModalOpen(false)}
            >
              No
            </Button>
            <Button
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              onClick={moveEmployee}
            >
              Yes
            </Button>
          </div>
        </div>
      </div>
    )}
  </>
)}

{activeTab === "admin-management" && (
  <>
    {/* Confirmation Modal for Admin Management */}
    {isModalOpen && (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-6 rounded shadow-lg w-96">
          <h2 className="text-lg font-semibold mb-4">Confirm Action</h2>
          <p className="mb-6">
            Are you sure you want to{" "}
            <span className="font-bold">
              {modalAction === "add" ? "add" : "remove"}
            </span>{" "}
            the selected team(s)?
          </p>
          <div className="flex justify-end space-x-4">
            <Button
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              onClick={handleAction}
            >
              Confirm
            </Button>
          </div>
        </div>
      </div>
    )}
  </>
)}
    </div>
  );
};

export default UserManagement;