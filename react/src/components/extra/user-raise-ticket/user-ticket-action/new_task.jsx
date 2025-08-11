import React, { useState, useEffect } from "react";
import { FaTimesCircle, FaPlusCircle } from "react-icons/fa";
import axiosClient from "@/lib/axios-client";
import { Separator } from "@/components/ui/separator";
import { toast } from "react-toastify";

export default function NewTask({ onCreate, onClose }) {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [loading, setLoading] = useState(false);

  // Errors
  const [titleError, setTitleError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [projectError, setProjectError] = useState("");

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await axiosClient.get("/tickets/getproject");
        if (response.data.message === "Success") {
          setProjects(response.data.data);
        }
      } catch (error) {
        toast.error("Failed to fetch projects");
      }
    }
    fetchProjects();
  }, []);

  const validate = () => {
    let ok = true;
    if (!title) {
      setTitleError("Title is required");
      ok = false;
    } else setTitleError("");
    if (!description) {
      setDescriptionError("Description is required");
      ok = false;
    } else setDescriptionError("");
    if (!selectedProject) {
      setProjectError("Project is required");
      ok = false;
    } else setProjectError("");
    return ok;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const userId = localStorage.getItem("USERID");
      if (!userId) {
        toast.error("USERID not found. Please log in again.");
        return;
      }

      setLoading(true);
      const payload = {
        project_id: Number(selectedProject),
        subject: title,
        description: description,
        created_by: Number(userId),
      };

      const response = await axiosClient.post("/tickets/new", payload);

      if (response.data && response.data.message === "Success") {
        toast.success("Ticket created!");
        onCreate?.(response.data.data);
        onClose?.();
      } else {
        toast.error("Failed to create ticket.");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Server error. Please try again later."
      );
    }
    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col w-full bg-gray-50 p-4"
    >
      <div className="space-y-2 border-b-[1px]">
        <div className="flex items-center justify-between pb-2 ">
          <h2 className="font-semibold">Create New Ticket</h2>
        </div>
        <Separator />
        {/* Project Dropdown */}
        <div>
          <select
            required
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-red-400"
          >
            <option value="">Select Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
          {projectError && (
            <p className="text-red-500 text-xs">{projectError}</p>
          )}
        </div>
        {/* Title */}
        <input
          className="py-3 mt-4 border w-full rounded-lg pl-2"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {titleError && <p className="text-red-500 text-xs">{titleError}</p>}
        {/* Description */}
        <textarea
          className="w-full py-3 border rounded-lg pl-2"
          placeholder="Click to add description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {descriptionError && (
          <p className="text-red-500 text-xs">{descriptionError}</p>
        )}
      </div>
      {/* Actions */}
      <div className="border-t-[0.5px] pt-2">
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 border rounded-md bg-gray-100 flex items-center gap-1 text-xs"
          >
            <FaTimesCircle />
            Discard
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border rounded-md bg-[#e11d48] text-white flex items-center gap-1 text-xs"
          >
            <FaPlusCircle />
            {loading ? "Saving..." : "Add"}
          </button>
        </div>
      </div>
    </form>
  );
}
