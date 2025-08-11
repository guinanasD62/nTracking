import { useLocation, useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import axiosClient from "@/lib/axios-client.js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@ui/alert-dialog";

const schema = z
  .object({
    new_password: z.string().min(6, "Password must be at least 6 characters"),
    confirm_password: z
      .string()
      .min(6, "Password must be at least 6 characters"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const userType = queryParams.get("userType"); // Get userType from URL
  const token = queryParams.get("token");
  const email = queryParams.get("email");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [alertOpen, setAlertOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data) => {
    setLoading(true);

    const endpoint =
      userType === "admin" ? "/reset-password/admin" : "/reset-password/user";

    axiosClient
      .post(endpoint, {
        email: email,
        token: token,
        password: data.new_password,
        password_confirmation: data.confirm_password,
      })
      .then((response) => {
        setMessage(
          response.data.message || "Password has been reset successfully."
        );
        setAlertOpen(true);
      })
      .catch((error) => {
        const response = error.response;
        if (response && response.data) {
          setMessage(response.data.message || "An error occurred.");
        }
        setAlertOpen(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleAlertOK = () => {
    setAlertOpen(false);

    if (userType === "admin") {
      navigate("/login");
    } else {
      navigate("/userlogin");
    }
  };

  return (
    <div
      className="bg-no-repeat bg-cover bg-center relative min-h-screen"
      style={{
        backgroundImage: `url(https://www.ismartrecruit.com/upload/blog/main_image/boost-employee-productivity.webp)`,
      }}
    >
      <div className="absolute bg-gradient-to-b from-red-500 to-red-400 opacity-75 inset-0 z-0"></div>
      <div className="flex justify-center items-center min-h-screen relative z-10">
        <div className="w-1/3 border p-4 m-4 rounded-lg shadow-xl bg-white">
          <p className="text-[#e11d48] font-extrabold text-2xl my-2 text-center mt-4 pt-4">
            Reset Password
          </p>

          <p className="text-gray-500 text-s font-thin text-center pb-4">
            Please enter your new password
          </p>
          <Separator className="mb-8" />

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex gap-4 mt-4">
              {/* New Password */}
              <div className="basis-1/2">
                <label className="text-gray-400 text-sm font-thin block mb-2 pl-2">
                  New Password
                </label>
                <input
                  placeholder="Enter New Password"
                  className="text-sm shadow-md w-full bg-gray-100 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#e11d48]"
                  type="password"
                  {...register("new_password")}
                />
                {errors.new_password && (
                  <p className="text-xs text-red-800 pl-2 mt-2">
                    {errors.new_password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="basis-1/2">
                <label className="text-gray-400 text-sm font-thin block mb-2 pl-2">
                  Confirm Password
                </label>
                <input
                  placeholder="Enter Confirm Password"
                  className="text-sm shadow-md w-full bg-gray-100 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#e11d48]"
                  type="password"
                  {...register("confirm_password")}
                />
                {errors.confirm_password && (
                  <p className="text-xs text-red-800 pl-2 mt-2">
                    {errors.confirm_password.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-center">
              <button
                className="shadow-md py-2 px-4 rounded-lg bg-[#e11d48] text-white my-4 hover:bg-[#e11]"
                disabled={loading}
              >
                {loading ? "Resetting..." : "Reset my Password"}
              </button>
            </div>
          </form>

          <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {message.includes("error") ? "Error" : "Success"}
                </AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogDescription>{message}</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogAction onClick={handleAlertOK}>
                  OK
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
