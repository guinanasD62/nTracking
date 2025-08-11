import React, { useEffect, useState } from "react";
import { DataTable } from "./members-table/data-table";
import { columns } from "./members-table/columns";
import { useParams } from "react-router-dom";
import axiosClient from "../../../../../lib/axios-client";
import { useStateContext } from "../../../../../context/ContextProvider";
import { toast } from "react-toastify";
import { ToastContainer } from 'react-toastify';

const MemberTable = () => {
  const { currentTeam } = useStateContext();
  const { projectId } = useParams();
  const [data, setData] = useState([]);
  const [roles, setRoles] = useState([]);
  const [enabled, setEnabled] = useState(false);

  const tempProjectId = projectId || "temp-project-1234";
  useEffect(() => {
    const loadMembers = async () => {
      try {
        const response = await axiosClient.get(`/projects/${projectId}/members`, {
          params: {
            teamid: currentTeam
          },
        });
        const members = response.data.members.map((member) => ({
          full_name: `${member.employee.first_name} ${member.employee.last_name}`,
          display_name: member.employee.username || member.employee.email || '',
          account_type: member.role?.name || 'Unknown',
          joining_date: member.created_at, // or format as needed
        }));
        setData(members);
        setRoles(response.data.roles);
      } catch (error) {
        console.error("Failed to fetch members:", error);
      }
    };

    if (projectId) {
      loadMembers();
    }
  }, [projectId]);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">
        Defaults        
      </h2>

      <div className="flex gap-2 pb-4 mb-4">
        <div className="basis-1/2 ">
          <label className="block text-sm text-gray-600 mb-2">
            Project lead
          </label>
          <select className="w-full p-2 border border-gray-200 rounded-lg">
            <option value="">None</option>
            <option value="dguinanas">dguinanas</option>
          </select>
        </div>

        <div className="basis-1/2">
          <label className="block text-sm text-gray-600 mb-2">
            Default assignee
          </label>
          <select className="w-full p-2 border border-gray-200 rounded-lg">
            <option value="">None</option>
            <option value="dguinanas">dguinanas</option>
          </select>
        </div>
      </div>

      <div className="pb-4 pt-4 mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-base font-medium">
            Grant view access to all work items for guest users:
          </h2>
          <p className="text-sm text-gray-600">
            This will allow guests to have view access to all the project work
            items.
          </p>
        </div>

        {/* Toggle switch */}
        <button
          type="button"
          onClick={() => setEnabled(!enabled)}
          className={`mt-2 relative inline-flex items-center h-6 w-11 rounded-full transition-colors ${
            enabled ? "bg-[#e11d48]" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <DataTable
        columns={columns(roles)}
        data={data}
        isLoading={data.length === 0}
        projectId={projectId}
      />

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default MemberTable;
