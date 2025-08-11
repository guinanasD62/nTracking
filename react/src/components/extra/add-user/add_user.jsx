import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Separator } from "@/components/ui/separator";
import axiosClient from "@/lib/axios-client";
import { toast } from "react-toastify";
import { useState } from "react";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "The password must be at least 8 characters."),
  department: z.string().min(1, "Department is required"),
  type: z.enum(["manager", "c-level", "bu"], {
    errorMap: () => ({ message: "Position is required" }),
  }),
  employee_id: z.string().min(1, "Employee ID is required"),
});

export function CreateUserModal({ open, onOpenChange }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({ resolver: zodResolver(schema) });

  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await axiosClient.post("/users/add", data);
      reset();
      toast.success("User added successfully.");
      onOpenChange(false);
    } catch (e) {
      toast.error(
        e?.response?.data?.message || "Failed to add user. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-50%">
        <DialogHeader>
          <p className="text-[#e11d48] text-lg font-bold">Add User</p>
          <Separator className="m-2" />
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className="text-sm text-gray-800 ml-2 mt-4">Name</label>
          <input
            {...register("name")}
            placeholder="Input user name"
            className="w-full mb-1 border border-gray-300 p-2 rounded-xl focus:ring-2 focus:ring-[#e11d48] focus:outline-none text-sm"
          />
          {errors.name && (
            <p className="text-red-500 text-xs ml-2 mb-3">
              {errors.name.message}
            </p>
          )}

          <label className="text-sm text-gray-800 ml-2 mt-4">Email</label>
          <input
            {...register("email")}
            placeholder="Input user email"
            className="w-full mb-1 border border-gray-300 p-2 rounded-xl focus:ring-2 focus:ring-[#e11d48] focus:outline-none text-sm"
          />
          {errors.email && (
            <p className="text-red-500 text-xs ml-2 mb-3">
              {errors.email.message}
            </p>
          )}

          <label className="text-sm text-gray-800 ml-2 mt-4">Employee ID</label>
          <input
            {...register("employee_id")}
            placeholder="Input employee ID"
            className="w-full mb-1 border border-gray-300 p-2 rounded-xl focus:ring-2 focus:ring-[#e11d48] focus:outline-none text-sm"
          />
          {errors.employee_id && (
            <p className="text-red-500 text-xs ml-2 mb-3">
              {errors.employee_id.message}
            </p>
          )}

          <label className="text-sm text-gray-800 ml-2 mt-4">
            Temporary Password
          </label>
          <input
            {...register("password")}
            placeholder="Create temporary password"
            // type="password"
            className="w-full mb-1 border border-gray-300 p-2 rounded-xl focus:ring-2 focus:ring-[#e11d48] focus:outline-none text-sm"
          />
          {errors.password && (
            <p className="text-red-500 text-xs ml-2 mb-3">
              {errors.password.message}
            </p>
          )}

          <div className="gap-2 flex mb-1">
            <div className="basis-1/2">
              <label className="text-sm text-gray-800 ml-2 mt-4">
                Department
              </label>
              <input
                {...register("department")}
                placeholder="Input user department"
                className="w-full mb-1 border border-gray-300 p-2 rounded-xl focus:ring-2 focus:ring-[#e11d48] focus:outline-none text-sm"
              />
              {errors.department && (
                <p className="text-red-500 text-xs ml-2 mb-3">
                  {errors.department.message}
                </p>
              )}
            </div>
            <div className="basis-1/2">
              <label className="text-sm text-gray-800 ml-2 mt-4">
                Position
              </label>
              <select
                {...register("type")}
                className="w-full py-2 mb-1 border border-gray-300 px-2 rounded-xl focus:ring-2 focus:ring-[#e11d48] focus:outline-none text-sm"
                defaultValue=""
              >
                <option value="" disabled>
                  Select Position
                </option>
                <option value="manager">Manager</option>
                <option value="c-level">C-Level</option>
                <option value="bu">BU</option>
              </select>
              {errors.type && (
                <p className="text-red-500 text-xs ml-2 mb-3">
                  {errors.type.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end mt-4 gap-2">
            <DialogClose asChild>
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-gray-200 text-gray-800"
              >
                Cancel
              </button>
            </DialogClose>
            <button
              type="submit"
              className="bg-[#e11d48] text-white text-sm rounded-xl py-2 px-6"
              disabled={loading}
            >
              {loading ? "Adding..." : "Add User"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
