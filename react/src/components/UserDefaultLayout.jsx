/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useStateContext } from "../context/ContextProvider";
import axiosClient from "../lib/axios-client.js";

// import Navbar from "./layout/Navbar.jsx";
// import { Sidebar } from "./extra/sidebar";
import { Toaster } from "./ui/sonner";
import BlockLayout from "./BlockLayout";
import UserBlockLayout from "./UserBlockLayout";
// import { echoInstance } from '@/lib/echo';

export default function UserDefaultLayout() {
  const { token, setUser } = useStateContext();
  const location = useLocation();

  useEffect(() => {
    document.title = "nTrac User | Dashboard";
  }, [location]);

  // useEffect(() => {
  //   axiosClient.get("/user").then(({ data }) => {
  //     setUser(data);
  //   });
  // }, []);

  if (!token) {
    // if (localStorage.getItem("USERTYPE") === "ADMIN") {
    //   return <Navigate to="/login" />;
    // } else {
    //   return <Navigate to="/userlogin" />;
    // }
    return <Navigate to="/userlogin" />;
  }

  return (
    <UserBlockLayout>
      <Outlet />
      <Toaster />
    </UserBlockLayout>
  );

  // return (
  //   <div className="md:block">
  //     <Navbar />
  //     <div className="border-t">
  //       <div className="bg-background">
  //         <div className="grid lg:grid-cols-7">
  //           <Sidebar playlists={playlists} className="hidden lg:block" />
  //           <div className="col-span-3 lg:col-span-6 lg:border-l">
  //             <Outlet />
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //     <Toaster />
  //   </div>
  // );
}
