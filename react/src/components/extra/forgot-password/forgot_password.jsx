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

const schema = z.object({
  email: z.string().email("Invalid Email"),
  // company_code: z.string().min(3, "Company Code Required"),
});

const ForgotPassword = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const userType = queryParams.get("userType");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [alertOpen, setAlertOpen] = useState(false);
  const navigate = useNavigate();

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
      userType === "admin" ? "/forgot-password/admin" : "/forgot-password/user";

    axiosClient
      .post(endpoint, {
        email: data.email,
        company_code: data.company_code,
      })
      .then((response) => {
        setMessage(response.data.message || "Password reset link sent.");
        setAlertOpen(true); // Open the alert dialog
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
            Forgot Password for {userType === "admin" ? "Admin" : "User"}
          </p>

          <p className="text-gray-500 text-s font-thin text-center pb-4">
            Please enter your email address. You will receive a link to create a
            new password via email.
          </p>
          <Separator className="mb-2 mx-4" />

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex gap-4 mt-4">
              <div className="basis-2/3">
                <label className="text-gray-400 text-sm font-thin block mb-2 pl-2">
                  Email
                </label>
                <input
                  placeholder="sample@email.com"
                  className="w-full text-sm shadow-md bg-gray-100 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#e11d48]"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-800 pl-2 mt-2">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="basis-1/3">
                <label className="text-gray-400 text-sm font-thin block mb-2 pl-2">
                  Company Code
                </label>
                <input
                  placeholder="Enter Company Code"
                  className="w-full text-sm shadow-md bg-gray-100 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#e11d48]"
                  {...register("company_code")}
                />
                {errors.company_code && (
                  <p className="text-xs text-red-800 pl-2 mt-2">
                    {errors.company_code.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-center">
              <button
                className="shadow-md py-2 px-8 my-4 mt-8 rounded-lg bg-[#e11d48] text-white hover:bg-[#e11]"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Email"}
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

export default ForgotPassword;
