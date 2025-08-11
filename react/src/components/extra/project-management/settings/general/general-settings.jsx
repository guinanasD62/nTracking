import { Image } from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import beach from "@/assets/beach.png";
import { Separator } from "@/components/ui/separator";
import EmojiPicker from "emoji-picker-react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ToastContainer } from 'react-toastify';
import axiosClient from "../../../../../lib/axios-client";

// In GeneralSettings:
// Fetch project details on mount using projectId param.
// Populate form inputs with fetched data.
// Implement Update Project button (or auto-save) to PATCH updates to API.
// Optionally notify ProjectCardGrid on update to refresh list or update project in state.

const GeneralSettings = () => {
  const { projectId } = useParams();
  const [emoji, setEmoji] = useState("😊");
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    projectName: "",
    projectId: "",
    description: "",
  });

  useEffect(() => {
    if (!projectId) return;

    const fetchProject = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get(`/projects/${projectId}`);
        const p = res.data;
        setFormData({
          projectName: p.title,
          description: p.description,
          projectId: p.id,
        });
        setEmoji(p.emoji || "😊");
        if (p.background_image) {
          setBackgroundImage(p.background_image); // optionally store preview url
        }
        setLoading(false);
      } catch (err) {
        setLoading(false);
        toast.error("Failed to load project data.");
        console.error(err);
      }
    };

    fetchProject();
  }, [projectId]);

  const tempProjectId = projectId || "temp-project-1234";

  const handleEmojiChange = (emojiData) => {
    setEmoji(emojiData.emoji);
    setShowPicker(false);
  };

  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const getDefaultImageFile = async () => {
    const response = await fetch(beach);
    const blob = await response.blob();
    return new File([blob], "default-cover.png", { type: blob.type });
  };

  const handleUpdateProject = async () => {
    const formPayload = new FormData();
    formPayload.append('title', formData.projectName);
    formPayload.append('description', formData.description);
    formPayload.append('emoji', emoji);
    if (backgroundImage instanceof File) {
      formPayload.append('background_image', backgroundImage);
    }
    else if (!backgroundImage) {      
      const defaultFile = await getDefaultImageFile();
      formPayload.append('background_image', defaultFile);
    }
    formPayload.append('_method', "PUT");

    try {
      const res = await axiosClient.post(`/projects/${projectId}`, formPayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success("Ticket Category updated successfully.");

    } catch (err) {
      toast.error("Failed to update project.");
      console.error(err);
    }
  };
  
  if(loading){
    return (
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
    );
  }

  return (
    <div className="space-y-4 p-4">      
      <div className="relative">
        <Image
          src={
            backgroundImage
              ? typeof backgroundImage === "string"
                ? backgroundImage // base64 string from server
                : URL.createObjectURL(backgroundImage) // file selected
              : beach
          }
          alt="cover"
          className="w-full h-[45vh] object-cover shadow-md hover:shadow-xl transition-shadow duration-400"
        />

        <button
          className="absolute left-4 bottom-5 p-1 bg-white rounded-full shadow-md hover:shadow-xl transition-shadow duration-400 text-3xl"
          onClick={() => setShowPicker(!showPicker)}
        >
          {emoji}
        </button>

        {showPicker && (
          <div className="absolute left-4 bottom-16">
            <EmojiPicker onEmojiClick={handleEmojiChange} />
          </div>
        )}
        
        <label className="absolute right-4 bottom-5 p-2 bg-[#E11d48] text-white rounded-md shadow-md hover:shadow-xl transition-shadow duration-400 cursor-pointer">
          Change Cover
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setBackgroundImage(e.target.files[0])}
            className="hidden"
          />
        </label>
      </div>

      <div className="pt-10 space-y-6">
        <div>
          <label className="text-sm font-medium">Project Name</label>
          <input
            placeholder="Project Name"
            className="w-full mt-2 p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
            value={formData.projectName}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, projectName: e.target.value }))
            }
          />
        </div>

        <div>
          <label className="text-sm font-medium">Description</label>
          <textarea
            placeholder="Description"
            className="w-full mt-2 p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
            rows={4}
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
          />
        </div>

        <div className="flex gap-4">
          <div className="w-1/2">
            <label className="text-sm font-medium">Project ID</label>
            <input
              placeholder="Project ID"
              className="w-full mt-2 p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
            />
          </div>

          <div className="w-1/2">
            <label className="text-sm font-medium">Network</label>
            <select
              id="visibility"
              name="visibility"
              placeholder="Network"
              className="w-full mt-2 p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Project Timezone</label>
          <input
            placeholder="Project Timezone"
            className="w-full mt-2 p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
          />
        </div>
      </div>

      {/* <div className="flex gap-2">
        <select
          id="visibility"
          name="visibility"
          className="pl-3 border border-gray-300 rounded-md p-1 shadow-md hover:shadow-xl transition-shadow duration-400 appearance-none"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>

        <select
          id="lead"
          name="lead"
          className="pl-3 border border-gray-300 rounded-md p-1 shadow-md hover:shadow-xl transition-shadow duration-400 appearance-none"
        >
          <option value="">Lead</option>
          <option value="you">You</option>
          <option value="user1">User 1</option>
        </select>
      </div> */}

      <Separator className="my-4" />

      {/* <div className="flex gap-2 justify-end">
        <button className="border border-gray-300 rounded-md p-1 pl-3 pr-3 shadow-md hover:shadow-xl transition-shadow duration-400">
          Cancel
        </button> */}
      <button onClick={handleUpdateProject} className=" bg-[#e11d48] text-white border border-gray-300 rounded-md p-1 pl-3 pr-3 shadow-md hover:shadow-xl transition-shadow duration-400">
        Update Project
      </button>
      {/* </div> */}
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default GeneralSettings;
