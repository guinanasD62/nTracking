import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useStateContext } from "./context/ContextProvider";

const ActivityTrackingSeparator = () => {
  const idParameter = useParams().empId;
  const navigate = useNavigate(); // Correct usage of navigation hook
  const { empId } = useParams(idParameter); // If you need to use params
  const { currentTeam } = useStateContext();

  useEffect(() => {
    console.log("This is the current teams: ", currentTeam); // More appropriate log message
    // Conditional navigation logic if needed
    // if (currentTeam !== 1) {
    //   console.log("Launching: ", currentTeam); // More appropriate log message
    //   //   handleEmployeeChange();

    //   navigate(`/activity-tracking`); // Dynamic routing using template literal
    // } else {
    navigate(`/activity-trackingdev`); // Dynamic routing using template literal
    // }
  }, [currentTeam, navigate]);

  const handleEmployeeChange = () => {
    console.log("Going: ", currentTeam); // More appropriate log message
    navigate(`/activity-tracking`); // Dynamic routing using template literal
  };

  return null; // Return null if nothing needs to be rendered
};

export default ActivityTrackingSeparator;
