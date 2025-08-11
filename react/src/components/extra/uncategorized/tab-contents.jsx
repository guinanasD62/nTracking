import React, { useMemo, useState } from "react";
import axiosClient from "@/lib/axios-client";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import moment from "moment";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "./data-table";
import { useStateContext } from "@/context/ContextProvider";
import { DataTableColumnHeader } from "./data-table-column-header"; // Import DataTableColumnHeader
import { NewCategory } from './new-category';
import { PlusIcon,EyeOpenIcon } from '@radix-ui/react-icons';
import SubRowModal from "./modalData";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
//import { DatePicker } from "@/components/extra/date-picker"

const TabContents = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subRowsData, setSubRowsData] = useState([]);
  const [weekRange, setWeekRange] = useState({ from: "", to: "" }); // Week range state

  const columns = useMemo(() => [
    {
      accessorKey: "description",
      header: ({ column }) => (
        <DataTableColumnHeader 
        column={column} 
        title="Task Description"
        className="text-white font-bold" // Added color styles
      />
      
      ),
      cell: ({ row }) => {
        let description = row.original.description || "";
        description = description.charAt(0).toUpperCase() + description.slice(1);
        if (description.endsWith(":")) { // Remove trailing colon if present
          description = description.slice(0, -1);
        }
        return description;
      }
    },
    // {
    //   accessorKey: "date",
    //   header: ({ column }) => (
    //     <DataTableColumnHeader column={column} title="Date" />
    //   ),
    //   footer: (props) => props.column.id,
    // },
    {
      accessorKey: "totalDuration",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total Duration" 
        className="text-white font-bold" // Added color styles
        />
      ),
      cell: ({ row }) => {
        const totalDuration = row.original.totalDuration; // Assume totalDuration is in seconds
    
        if (totalDuration && totalDuration > 0) {
          const hours = Math.floor(totalDuration / 3600);  // Get hours
          const minutes = Math.floor((totalDuration % 3600) / 60);  // Get remaining minutes
          const seconds = totalDuration % 60;  // Get remaining seconds
    
          let formattedDuration = "";
          
          if (hours > 0) {
            formattedDuration += `${hours} hours `;
          }
          if (minutes > 0) {
            formattedDuration += `${minutes} minutes `;
          }
          if (seconds > 0) {
            formattedDuration += `${seconds} seconds`;
          }
    
          return formattedDuration.trim();
        }
    
        return "0 seconds"; // Default if no duration
      }
    },

    {
      accessorKey: "actions",
      header: "Action",
      cell: ({ row }) => (
        <div className="flex justify-center items-center space-x-2 bg-gray-100 p-2 rounded-md">
          <NewCategory
            trigger={<Button size="sm" aria-label="Add Category"><PlusIcon /></Button>}
            termValue={row.original.description}
            currentTeam={currentTeam} // Passing down to NewCategory
          />
          <Button size="sm" onClick={() => openModal(row.original.subRows)} aria-label="View Details">
            <EyeOpenIcon className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ], [currentTeam]);

  // Modal handling
  const openModal = (subRows) => {
    setSubRowsData(subRows || []);  // Set the subRows data for the modal
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setSubRowsData([]); // Clear data when closing modal
  };

  //**Function to format the fetched data
  const formatData = (data) => {
    const formattedData = [];
    const groupedPrefixes = {};

    data.forEach((item) => {
      const prefixMatch = item.description.match(/^.*?:\s/);
      const prefix = prefixMatch ? prefixMatch[0].trim() : item.description;

      const subRow = {
        id: item.userid,
        totalDuration: item.duration ?? 0,
        employee:  `${item.employee?.first_name ?? ""} ${item.employee?.last_name ?? ""}`.trim(),
        description: item.description,
        count: item.time,
        date: item.date, //date: item.end_time,
        level: 2,
        logId: item.id,
      };

      if (!groupedPrefixes[prefix]) {
        groupedPrefixes[prefix] = {
          userid: item.userid, //id: item.userid,
          totalDuration: item.duration ?? 0, //totalDuration: item.duration ?? 0,
          employee: null,
          description: prefix,
          count: 1,
          date: item.date,
          level: 1,
          subRows: [subRow],
          logId: null,
        };
        formattedData.push(groupedPrefixes[prefix]);
      } else {
        groupedPrefixes[prefix].count += 1;
        groupedPrefixes[prefix].totalDuration += parseInt(item.duration, 10) || 0;//        groupedPrefixes[prefix].totalDuration += parseInt(item.duration);
        groupedPrefixes[prefix].subRows.push(subRow);
      }
    });

    // console.log("Formatted Data:", formattedData);
    return formattedData;
  };

  const { isLoading, error, data } = useQuery({
    queryKey: ["neutralData", date, currentTeam],
    queryFn: async () => {
      const formattedDate = moment(date).format("YYYY-MM-DD");
      const res = await axiosClient.get("/apps/neutral", {
        params: {
          date: formattedDate,
          teamId: currentTeam,
        },
      });

      // Set the week range from the response
      if (res.data && res.data.range) {
        setWeekRange(res.data.range);
      }

      return formatData(res.data.data || []);
    },
    enabled: !!currentTeam && !!date, // Ensure the query runs only if teamId and date are available
    staleTime: 5 * 60 * 1000, // Data is fresh for 5 minutes
    cacheTime: 30 * 60 * 1000, // Cache data for 30 minutes
    retry: 2, // Retry failed requests up to 2 times
    onError: (err) => {
      console.error("Error fetching neutral data:", err);
    },
  });

  if (!currentTeam) {
    return (
      <div className="h-full px-4 py-3 lg:px-6">
        <p className="text-sm text-gray-600">Loading team...</p>
      </div>
    );
  }
  
  return (
    <div className="h-full px-4 py-3 lg:px-6">
      {!currentTeam ? (
        // If there's no currentTeam, show a message
        <p className="text-sm text-gray-600">Loading team ...</p>
      ) : (
    <div className="h-full px-4 py-3 lg:px-6">
      <ToastContainer />
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-1">
         
          {weekRange.from && weekRange.to ? (
            <p className="text-sm text-gray-600">
              Week Range: Last Week to Current Week
            </p>
          ) : (
            <p className="text-sm text-gray-600">No week range available.</p>
          )}
        </div>
        {/* <div className="flex items-center space-x-2">
          <DatePicker />
        </div> */}
      </div>
      <div className="mb-4">
        {/* Optional: Display any additional filters or controls here */}
      </div>
      <div className="relative">
        <div className="h-full flex-1 flex-col space-y-4 p-4 md:flex">
          {isLoading ? (
            <p>Loading...</p>
          ) : error ? (
            <p className="text-red-500">Failed to load data.</p>
          ) : (
            <>
              {console.log("Passing data to DataTable:", data)}
              <DataTable columns={columns} data={data ?? []} />
            </>
          )}
        </div>
      </div>
      {/* Modal for Sub Rows */}
      <SubRowModal isOpen={isModalOpen} closeModal={closeModal} subRows={subRowsData} />
    </div>
     )}
    </div>
  );
};

export default TabContents;
