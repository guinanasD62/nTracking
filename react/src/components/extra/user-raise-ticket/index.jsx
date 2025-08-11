import React, { useState, useEffect } from "react";
import axiosClient from "@/lib/axios-client";
import Main from "./home";
import TicketMain from "./user-ticket/ticket-main";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const Index = () => {
  const [activeTab, setActiveTab] = useState("main");
  const [hasProjects, setHasProjects] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const userId = localStorage.getItem("USERID");
    
    if (!userId) {
      setLoading(false);
      setError("No USERID found in localStorage");
      setHasProjects(false);
      return;
    }

    const fetchProjects = async () => {
      try {
        const response = await axiosClient.get(`/tickets/getproject/member/${userId}`);
        setHasProjects(response.data.count > 0);
        // If no projects and currently on main tab, switch to tickets
        if (!(response.data.count > 0) && activeTab === "main") {
          setActiveTab("ticket");
        }
      } catch (err) {
        console.error("Error fetching projects:", err);
        setError(err.response?.data?.message || "Failed to load projects");
        setHasProjects(false);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Filter tabs based on project availability
  const filteredTabItems = [
    { key: "main", label: "Overview" },
    { key: "ticket", label: "My Tickets" },
  ].filter(tab => tab.key !== "main" || hasProjects);

  const renderTab = () => {
    if (activeTab === "main") {
      if (loading) return <div className="p-4">Loading tickets...</div>;
      if (error) return <div className="p-4 text-red-500">{error}</div>;
      return <Main />;
    }
    if (activeTab === "ticket") return <TicketMain />;
    return null;
  };

  return (
    <div className="space-y-2">
      {filteredTabItems.length > 0 && (
        <>
          <div className="flex gap-2">
            {filteredTabItems.map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? "default" : "ghost"}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {tab.key === "main" && loading && (
                  <span className="ml-2 animate-pulse">...</span>
                )}
              </Button>
            ))}
          </div>
          <Separator className="my-4" />
        </>
      )}

      {renderTab()}
    </div>
  );
};

export default Index;