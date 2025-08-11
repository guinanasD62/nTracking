import React, { useState, useEffect } from "react";
import puzzlePhoto from "@/assets/puzzlePhoto.jpg";
import example from "@/assets/example.jpg";
import { CiSettings } from "react-icons/ci";
import { FaRegStar, FaStar } from "react-icons/fa";
import axiosClient from "@/lib/axios-client";
import { Separator } from "@/components/ui/separator";
import ProjectFeatureModal from "../home/work-item";
import CreateProject from "../home/create-project";
import { toast } from "react-toastify";
import { ToastContainer } from 'react-toastify';
import { Link, useNavigate } from "react-router-dom";

const mockProjects = [
  {
    id: 1,
    projectId: "602b5650-8324-4753-9115-c7b89c6100a0",
    title: "Ntract Issues",
    cover: puzzlePhoto,
    created: "May 9, 2025",
    emoji: "😊",
  },
  {
    id: 2,
    projectId: "123e4567-e89b-12d3-a456-426614174000",
    title: "Unknown Issues",
    cover: example,
    created: "Apr 24, 2025",
    emoji: "🚀",
  },
];

async function fetchProjects() {
  try {
    const response = await axiosClient.get('/projects');
    const data = response.data;

    return data.map((p) => ({
      ...p,
      projectId: p.id,
      cover: p.background_image || puzzlePhoto,
      created: new Date(p.created_at || Date.now()).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    }));
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    throw error;
  }
}

function ProjectCard({ project }) {
  const [liked, setLiked] = useState(false);
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/project-management/${project.projectId}/settings/general`)}
      className="border rounded-lg overflow-hidden shadow hover:shadow-lg transition-shadow duration-200 bg-white cursor-pointer"
    >
      <div className="relative">
        <img
          src={project.cover}
          alt={project.title}
          className="w-full h-30 object-cover"
        />

        <button
          className="absolute top-2 left-2 bg-white p-2 rounded-full shadow-md hover:shadow-lg transition-shadow duration-200 text-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {project.emoji}
        </button>

        <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white font-medium px-3 py-1 rounded">
          {project.title}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setLiked((v) => !v);
          }}
          className="absolute bottom-2 right-12 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow duration-200 text-xl"
        >
          {liked ? <FaStar className="text-[#E11d48]" /> : <FaRegStar />}
        </button>

        <Link
          to={`/project-management/${project.projectId}/settings/general`}
          className="absolute bottom-2 right-2 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow duration-200 text-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <CiSettings />
        </Link>
      </div>

      <div className="flex items-center justify-between p-4">
        <span className="text-sm text-gray-600">
          Created on {project.created}
        </span>
      </div>
    </div>
  );
}

async function createProjectAPI(newProject) {
  try {
    const formPayload = new FormData();
    formPayload.append("title", newProject.title);
    formPayload.append("description", newProject.description);
    formPayload.append("emoji", newProject.emoji);
    if (newProject.background_image) {
      formPayload.append("background_image", newProject.background_image);
    }

    const response = await axiosClient.post("/projects", formPayload, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const p = response.data;
    return {
      ...p,
      projectId: p.id,
      cover: p.background_image || puzzlePhoto,
      created: new Date(p.created_at || Date.now()).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    };
  } catch (error) {
    console.error("Project creation failed", error);
    throw error;
  }
}

export default function ProjectCardGrid() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFeatureModal, setShowFeatureModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchProjects()
      .then((data) => {
        setProjects(data.length > 0 ? data : mockProjects);
        setLoading(false);
      })
      .catch(() => {
        setProjects(mockProjects);
      })
      .finally(() => setLoading(false));
  }, []);

  const onProjectCreated = async () => {
    try {
      const updatedProjects = await fetchProjects();
      setProjects(updatedProjects);
      setShowFeatureModal(true);
      //toast.success("Project created");
    } catch {
      toast.error("Failed to reload projects");
    }
  };  

  return (
    <section className="px-4 py-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Ticket Category</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-[#E11D48] text-white px-4 py-2 rounded-md hover:bg-[#E11D80] transition"
        >
          Add Ticket Category
        </button>
      </div>

      <Separator className="my-4" />

      {loading ? (
        <>
          <div className="p-6">Loading projects…</div>
          <div className="flex justify-center items-center h-full">
            <svg
              className=" animate-spin h-10 w-10 text-[#e11d48]"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span className="ml-2 text-[#e11d48] font-semibold text-lg">
              Loading...
            </span>
          </div>
        </>
      ) : (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}
        </div>
      )}      

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl overflow-y-auto max-h-[90vh] p-6 relative">
            <CreateProject
              closeModal={() => setShowCreateModal(false)}
              onCreate={async () => {
                await onProjectCreated();
                setShowCreateModal(false);
              }}
            />
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl"
              onClick={() => setShowCreateModal(false)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {showFeatureModal && (
        <ProjectFeatureModal
          onClose={() => setShowFeatureModal(false)}
          onOpenProject={() => {
            setShowFeatureModal(false);
            toast.success("Project created");
          }}
        />
      )}
      <ToastContainer position="top-right" autoClose={3000} />
    </section>
  );
}
