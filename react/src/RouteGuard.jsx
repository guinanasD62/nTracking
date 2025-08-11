import React from "react";
import { Navigate } from "react-router-dom";

const RouteGuard = ({ allowedRoles, children }) => {
  const userType = localStorage.getItem("USERTYPE"); // Get USERTYPE from localStorage
  const userId = localStorage.getItem("USERID");

  if (!allowedRoles.includes(userType)) {
    // Redirect to an appropriate page if the user doesn't have access
    if (
      userType === "ADMIN" ||
      userType === "BU" ||
      userType === "C-LEVEL"
    ) {
      return <Navigate to="/dashboard" />;
    } else if (userType === "SUPERADMIN") {
      return <Navigate to="/tenant-management" />;
    } else {
      if (userId) {
        return <Navigate to="/userdashboard" />;
      } else {
        return <Navigate to="/userlogin" />;
      }
    }
  }

  return children;
};

export default RouteGuard;
