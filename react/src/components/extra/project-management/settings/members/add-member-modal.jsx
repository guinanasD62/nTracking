import { useEffect, useState } from 'react';
import axiosClient from "../../../../../lib/axios-client";
import { useStateContext } from "../../../../../context/ContextProvider";
import { toast } from "react-toastify";
import { ToastContainer } from 'react-toastify';

const AddMemberModal = ({ onClose, onAdd, projectId }) => {
  const { currentTeam } = useStateContext();
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(currentTeam);
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  useEffect(() => {    
    axiosClient.get('/teams')
      .then(res => {
        const teamData = Array.isArray(res.data.data) ? res.data.data : [];
        setTeams(teamData);
        if (teamData.length) {
          setSelectedTeam(currentTeam || teamData[0].id); 
        }
      })
      .catch(error => {
        console.error("Failed to fetch teams:", error);
      });
  }, []);

  useEffect(() => {
    if (!projectId) return;
    axiosClient.get(`/projects/${projectId}/members`, {
          params: {
            teamid: selectedTeam
          },
        })
      .then(res => {
        setEmployees(res.data.employees);
        setRoles(res.data.roles);
        setMembers(res.data.members);

        if (res.data.employees.length) setSelectedUser(res.data.employees[0].id);
        if (res.data.roles.length) setSelectedRole(res.data.roles[0].id);
      });
  }, [projectId, selectedTeam]);

  const handleAdd = () => {
    if (!selectedUser || !selectedRole) return;

    axiosClient.post(`/projects/members`, {
      project_id: projectId,
      userid: selectedUser,
      roleid: selectedRole,
    })
    .then(response => {
      toast.success("Member added successfully.");      
      console.log("Member added successfully:", response.data);
      onClose();
    })
    .catch(error => {
      toast.error("Failed to add member.");
      console.error("Failed to add member:", error);      
    });

    onAdd({ userid: selectedUser, roleid: selectedRole });
  };

  return (
    <div>
      <h2 className="text-lg font-semibold pt-3 pb-3">Add member</h2>
      <p className="font-light">Invite members to work on your project.</p>

      <div className="flex gap-2 pt-2 pb-2">
        <select
          id="team"
          name="team"
          className="basis-4/5 p-2 border border-gray-300 rounded-lg shadow-md hover:shadow-xl"
          value={selectedTeam}
          onChange={(e) => setSelectedTeam(e.target.value)} // Handle team change
        >
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        <select
          id="user"
          name="user"
          className="basis-4/5 p-2 border border-gray-300 rounded-lg shadow-md hover:shadow-xl"
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
        >
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.first_name} {emp.last_name}
            </option>
          ))}
        </select>

        <select
          id="role"
          name="role"
          className="basis-1/5 p-2 border border-gray-300 rounded-lg shadow-md hover:shadow-xl"
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
        >
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2 justify-end pt-2">
        <button
          onClick={onClose}
          className="border bg-gray-200 border-gray-300 rounded-md p-1 pl-3 pr-3 shadow-md hover:shadow-xl transition-shadow duration-400"
        >
          Cancel
        </button>
        <button
          onClick={handleAdd}
          className="bg-[#e11d48] text-white border border-gray-300 rounded-md p-1 pl-3 pr-3 shadow-md hover:shadow-xl transition-shadow duration-400"
        >
          Add Member
        </button>
      </div>      
    </div>
  );
};

export default AddMemberModal;
