import { useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button.jsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@ui/alert-dialog";
import { Separator } from "@/components/ui/separator.jsx";
import axiosClient from "@/lib/axios-client";

const schema = z
  .object({
    name: z.string().min(1, "Company name is required"),
    employee_count: z.string().min(1, "Select team size"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export default function AddTenant({ onClose }) {
  const companyNameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const confirmPasswordRef = useRef();
  const [employeeCount, setEmployeeCount] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const payload = {
      name: companyNameRef.current.value,
      email: emailRef.current.value,
      password: passwordRef.current.value,
      employee_count: employeeCount,
      confirm_password: confirmPasswordRef.current.value,
    };

    const validation = schema.safeParse(payload);
    if (!validation.success) {
      const fieldErrors = {};
      validation.error.errors.forEach((error) => {
        fieldErrors[error.path[0]] = error.message;
      });
      setErrors(fieldErrors);
      setLoading(false);
      return;
    }

    const { confirm_password, ...apiPayload } = payload;

    axiosClient
      .post("/tenants", {
        ...apiPayload,
        employee_count: Number(apiPayload.employee_count),
      })
      .then((res) => {
        setMessage(res.data.message || "Tenant created successfully!");
        setSuccess(true);
        setAlertOpen(true);
      })
      .catch((err) => {
        if (err.response?.data?.message) {
          setMessage(err.response.data.message);
        } else {
          setMessage("Registration failed.");
        }
        setSuccess(false);
        setAlertOpen(true);
      })
      .finally(() => setLoading(false));
  };

  const handleAlertOK = () => {
    setAlertOpen(false);
    if (success) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl p-12 w-1/3 relative">
        <button
          className="absolute top-2 right-4 text-3xl font-bold text-gray-600 hover:text-black"
          onClick={onClose}
        >
          &times;
        </button>

        <div className="mb-4">
          <h3 className="font-semibold text-2xl text-gray-800">Add Tenant</h3>
          <p className="text-gray-500">Create a new tenant.</p>
          <Separator className="mt-0 pt-0 mb-4" />
        </div>

        <form onSubmit={onSubmit}>
          <div className="space-y-5">
            <div className="flex gap-2 items-end">
              <div className="space-y-2 basis-4/5">
                <label className="text-sm font-medium text-gray-700 tracking-wide">
                  Company Name
                </label>
                <input
                  className="w-full text-base px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#e11d48]"
                  type="text"
                  ref={companyNameRef}
                  placeholder="Enter your Company Name"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name}</p>
                )}
              </div>
              <div className="space-y-2 basis-2/5">
                <label className="text-sm font-medium text-gray-700 tracking-wide">
                  Team Size
                </label>
                <select
                  value={employeeCount}
                  onChange={(e) => setEmployeeCount(e.target.value)}
                  className="w-full text-base px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#e11d48]"
                >
                  <option value="">No.</option>
                  {[10, 20, 50, 100, 200, 500].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                {errors.employee_count && (
                  <p className="text-red-500 text-sm">
                    {errors.employee_count}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 tracking-wide">
                Email
              </label>
              <input
                className="w-full text-base px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#e11d48]"
                type="email"
                ref={emailRef}
                placeholder="admin@novatechset.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email}</p>
              )}
            </div>

            <div className="flex gap-4">
              <div className="space-y-2 w-1/2">
                <label className="text-sm font-medium text-gray-700 tracking-wide">
                  Password
                </label>
                <input
                  className="w-full text-base px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#e11d48]"
                  type="password"
                  ref={passwordRef}
                  placeholder="Create password"
                />
                {errors.password && (
                  <p className="text-red-500 text-sm">{errors.password}</p>
                )}
              </div>
              <div className="space-y-2 w-1/2">
                <label className="text-sm font-medium text-gray-700 tracking-wide">
                  Confirm Password
                </label>
                <input
                  className="w-full text-base px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#e11d48]"
                  type="password"
                  ref={confirmPasswordRef}
                  placeholder="Confirm password"
                />
                {errors.confirm_password && (
                  <p className="text-red-500 text-sm">
                    {errors.confirm_password}
                  </p>
                )}
              </div>
            </div>

            <Button
              disabled={loading}
              type="submit"
              className="w-full flex justify-center bg-[#e11d48] hover:bg-blue-500 text-white p-3 rounded-full tracking-wide font-semibold shadow-lg transition duration-500"
            >
              {loading ? "Loading..." : "Add Tenant"}
            </Button>
          </div>
        </form>

        <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {success ? "Success" : "Error"}
              </AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogDescription>{message}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogAction onClick={handleAlertOK}>OK</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
