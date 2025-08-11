import { Image } from "@chakra-ui/react";
import React, { useState } from "react";
import beach from "@/assets/beach.png";
import { Separator } from "@/components/ui/separator";
import EmojiPicker from "emoji-picker-react";
import { z } from "zod";
import { toast } from "react-toastify";
import axiosClient from "../../../../lib/axios-client";

const projectSchema = z.object({
  projectName: z.string().min(1, "Ticket Name is required"),
  //projectId: z.string().min(1, "Ticket ID is required"),
  description: z.string().min(1, "Description is required"),
});

const CreateProject = ({ closeModal, onCreate }) => {
  const [emoji, setEmoji] = useState("😊");
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [formData, setFormData] = useState({
    projectName: "",
    projectId: "",
    description: "",
  });
  const [errors, setErrors] = useState({});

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

  const handleCreateProject = async () => {
    const result = projectSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors(fieldErrors);
    } else {
      setErrors({});
      // Pass validated data to parent for API creation
      /*onCreate({
        title: formData.projectName,
        projectId: formData.projectId,
        description: formData.description,
        emoji,
      });*/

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

      try {
        const res = await axiosClient.post('/projects', formPayload, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        toast.success("Ticket Category created successfully.");
        if (typeof onCreate === "function") {
          await onCreate(res.data);
        }
        closeModal();
      } catch (err) {
        toast.error("Failed to create project.");
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div className="relative">
        <Image
          src={backgroundImage ? URL.createObjectURL(backgroundImage) : beach}
          alt="cover"
          className="w-full h-[45vh] object-cover shadow-md hover:shadow-xl transition-shadow duration-400"
        />

        <button
          className="absolute left-4 bottom-5 p-1 bg-gray-100  rounded-full shadow-md hover:shadow-xl transition-shadow duration-400 text-3xl"
          onClick={() => setShowPicker(!showPicker)}
          type="button"
        >
          {emoji}
        </button>

        {showPicker && (
          <div className="absolute left-4 bottom-16 z-50">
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

      <div className="flex w-full gap-2 pt-10">
        <div className="basis-4/5">
          <input
            name="projectName"
            value={formData.projectName}
            onChange={handleInputChange}
            placeholder="Ticket Category Name"
            className="w-full p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
            type="text"
          />
          {errors.projectName && (
            <p className="text-red-500 text-xs mt-1">{errors.projectName[0]}</p>
          )}
        </div>
        <div className="basis-1/5">
          {/* <input
            name="projectId"
            value={formData.projectId}
            onChange={handleInputChange}
            placeholder="Project ID"
            className="w-full p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
            type="text"
          />
          {errors.projectId && (
            <p className="text-red-500 text-xs mt-1">{errors.projectId[0]}</p>
          )} */}
        </div>
      </div>

      <div>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="Description ..."
          className="w-full p-2 border border-gray-300 rounded-md shadow-md hover:shadow-xl transition-shadow duration-400"
          rows={4}
        />
        {errors.description && (
          <p className="text-red-500 text-xs mt-1">{errors.description[0]}</p>
        )}
      </div>

      <div className="flex gap-2">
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
      </div>

      <Separator className="my-4" />

      <div className="flex gap-2 justify-end">
        <button
          className="bg-gray-200 border border-gray-300 rounded-md p-1 pl-3 pr-3 shadow-md hover:shadow-xl transition-shadow duration-400"
          onClick={closeModal}
          type="button"
        >
          Cancel
        </button>
        <button
          onClick={handleCreateProject}
          className="bg-[#e11d48] text-white border border-gray-300 rounded-md p-1 pl-3 pr-3 shadow-md hover:shadow-xl transition-shadow duration-400"
          type="button"
        >
          Create Ticket Category
        </button>
      </div>      
    </div>
  );
};

export default CreateProject;
