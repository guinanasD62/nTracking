import { Navigate } from "react-router-dom";
import DefaultLayout from "./components/DefaultLayout";
import GuestLayout from "./components/GuestLayout";
import { useEffect, useState } from "react";
import UserDefaultLayout from "./components/UserDefaultLayout";

const LayoutSwitch = ({ children }) => {
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    // Get user type from localStorage
    const userTypeFromStorage = localStorage.getItem("USERTYPE");
    setUserType(userTypeFromStorage);
  }, []);

  if (userType === null) {
    // You might want to display a loading state while checking localStorage
    return <div>Loading...</div>;
  }

  // Render the appropriate layout based on the USERTYPE
  if (
    userType === "ADMIN" ||
    userType === "BU" ||
    userType === "C-LEVEL" ||
    userType === "SUPERADMIN"
  ) {
    return <DefaultLayout>{children}</DefaultLayout>;
  }

  if (userType === "USER") {
    return <UserDefaultLayout>{children}</UserDefaultLayout>;
  }

  // Redirect to login if no valid userType is found
  if (userType === "ADMIN" || userType === "SUPERADMIN") {
    return <Navigate to="/login" />;
  } else {
    return <Navigate to="/userlogin" />;
  }
};

export default LayoutSwitch;
