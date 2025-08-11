import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Select from "react-select";
import axiosClient from "@/lib/axios-client";

const AddTeamModal = ({ isOpen, onClose, onSubmit, newTeam, setNewTeam }) => {
  const [managers, setManagers] = useState([]); // Ensure initial state is an empty array
  const [searchQuery, setSearchQuery] = useState(""); 
  const [filteredManagers, setFilteredManagers] = useState([]); 

  useEffect(() => {
    if (isOpen) {
      const fetchManagers = async () => {
        try {
          const response = await axiosClient.get("/users"); // Replace with your API endpoint
          const users = response.data.data || []; // Use the `data` field inside the response
          const formattedManagers = users.map((user) => ({
            label: user.name, // Display the name in the dropdown
            value: user.id, // Store the ID as the value
          }));
          setManagers(formattedManagers);
          setFilteredManagers(formattedManagers);
        } catch (error) {
          console.error("Error fetching managers:", error);
          setManagers([]); // Fallback to an empty array
          setFilteredManagers([]); // Fallback to an empty array
        }
      };
      fetchManagers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = managers.filter((manager) =>
        manager.label.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredManagers(filtered);
    } else {
      setFilteredManagers(managers);
    }
  }, [searchQuery, managers]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded shadow-lg w-96">
        <h2 className="text-lg font-semibold mb-4">Add New Team</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Team Name
            </label>
            <Input
              type="text"
              value={newTeam.name}
              onChange={(e) =>
                setNewTeam((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Enter team name"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <Textarea
              value={newTeam.description}
              onChange={(e) =>
                setNewTeam((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Enter team description"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Manager
            </label>
            <Select
              options={filteredManagers}
              onChange={(selectedOption) =>
                setNewTeam((prev) => ({
                  ...prev,
                  manager_id: selectedOption.value, 
                }))
              }
              placeholder="Select a manager"
              className="w-full"
            />
          </div>
        </div>
        <div className="flex justify-end space-x-4 mt-6">
          <Button
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="px-4 py-2 text-white rounded hover:bg-[#c81b3f]"
            onClick={onSubmit}
          >
            Add Team
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddTeamModal;
