import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { Separator } from "@ui/separator";
import { columns } from "@/components/extra/transaction-approval/columns";
import { DataTable } from "@/components/extra/transaction-approval/data-table";
import axiosClient from "./lib/axios-client";
import { DatePicker } from "./components/extra/date-picker";
import { useStateContext } from "@/context/ContextProvider";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { ToastContainer } from "react-toastify";
import { Button } from "@ui/button";
import { AlertDialogTemplate } from "./components/layout/onmeeting-nofile-dialog";
import "react-toastify/dist/ReactToastify.css";

const TransactionApproval = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const { user, currentTeam } = useStateContext();
  const { date } = useDashboardContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState("on meeting");
  const historyRef = useRef(null);

  const handleOnMeeting = () => {
    setSelectedModule("on meeting");
    setDialogOpen(!dialogOpen);
  };

  const handleNoFile = () => {
    setSelectedModule("no file");
    setDialogOpen(!dialogOpen);
  };

  const fetchData = async () => {
    if (currentTeam) {
      try {
        const formattedDate = format(date, "yyyy-MM-dd");
        const response = await axiosClient.get("/viewRequestApprovalWManager", {
          params: {
            managerid: currentTeam,
            date: formattedDate,
          },
        });
  
        if (response.data) {
          console.log("API Response:", response.data);
          setData(response.data.data || []);
          setDateRange(response.data.range || { from: "N/A", to: "N/A" });
        } else {
          console.warn("API returned no data or range.");
          setData([]);
          setDateRange({ from: "N/A", to: "N/A" });
        }
      } catch (error) {
        console.error("Error fetching data", error);
        setError("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };

  const handleClickHist = () => historyRef.current?.focus();

  useEffect(() => {
    console.log("Effect triggered. Dependencies:", { date, user, currentTeam });
    if (!dialogOpen) {
      fetchData();
    }
  }, [date, user, currentTeam, dialogOpen]);

  return (
    <div className="h-full px-1 py-3 lg:px-4">
      <ToastContainer />
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Transaction Approval
          </h2>
          {dateRange.from && dateRange.to ? (
            <p className="text-sm text-gray-600 pt-5">
              Week Range: {dateRange.from} to {dateRange.to}
            </p>
          ) : (
            <p className="text-sm text-gray-600">No date range available.</p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            className="px-4 py-2 rounded "
            onClick={() => handleOnMeeting()}
          >
            On Meeting
          </Button>
          <Button
            className="px-4 py-2 rounded "
            onClick={() => handleNoFile()}
          >
            No File
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <DatePicker />
        </div>        
      </div>
      <Separator className="my-2" />
      <div className="relative">
        <div className="h-full flex-1 flex-col space-y-4 p-4 md:flex">
          {loading ? (
            <p>Loading...</p>
          ) : error ? (
            <p>{error}</p>
          ) : (
            <>
              {console.log("Passing data to DataTable:", data)}
              <DataTable columns={columns(fetchData, currentTeam)} data={data} />
            </>
          )}
        </div>
      </div>
      <AlertDialogTemplate
        title={"Applications Report Data"}
        open={dialogOpen}
        module={selectedModule}
        setDialogOpen={setDialogOpen}
        handleClickHist={handleClickHist}
      >
        {/* <FilterCard /> */}
      </AlertDialogTemplate>
    </div>    
  );
};

export default TransactionApproval;
