import React, { useEffect, useState } from "react";
import { DataTable } from "./recent-activity-table/data-table";
import { columns } from "./recent-activity-table/columns";
import axiosClient from "@/lib/axios-client";

const RecentTable = () => {
  // Removed the assigneeId prop since we're getting it from localStorage
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [assigneeId, setAssigneeId] = useState(null);

  useEffect(() => {
    // Get USERID from localStorage
    const userId = localStorage.getItem("USERID");
    if (userId) {
      setAssigneeId(userId);
    }
  }, []);

  useEffect(() => {
    const loadRecentActivities = async () => {
      try {
        setIsLoading(true);
        // Fetch data from API endpoint with the assigneeId
        const response = await axiosClient.get(`/tickets/recent/${assigneeId}`);

        // Assuming the API returns data in the same format as your mock
        setData(response.data.data || []);
      } catch (error) {
        console.error("Failed to load recent activities:", error);
        // toast.error(error.message || "Failed to load recent activities");
        setData([]); // Set empty array on error
      } finally {
        setIsLoading(false);
      }
    };

    if (assigneeId) {
      // Only fetch if assigneeId is available
      loadRecentActivities();
    }
  }, [assigneeId]); // Add assigneeId to dependency array

  return (
    <div>
      <h2 className="text-xl font-bold my-4 pt-4">Recents Activity</h2>
      <DataTable
        columns={columns()}
        data={data}
        isLoading={isLoading || !assigneeId} // Show loading if either fetching or waiting for userId
      />
    </div>
  );
};

export default RecentTable;
