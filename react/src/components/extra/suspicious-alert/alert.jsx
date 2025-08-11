import { useEffect, useState } from "react";
import axiosClient from "@/lib/axios-client";
import { DataTable } from "./table/data-table";
import { columns } from "./table/columns";
import moment from "moment";

export default function AlertTable({ team, date }) {
  const [data, setData] = useState([]);
  const [minDuration, setMinDuration] =  useState(1800);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!team || !date) {
      setIsLoading(true);
      return;
    }
  
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axiosClient.get("/suspiciousAlert", {
          params: {
            teamId: team,
            date: moment(date).format("YYYY-MM-DD"),
            minDuration,
          },
        });
  
        setData(response.data.data);
      } catch (error) {
        console.error("API Error", error);
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchData();
  }, [team, date, minDuration]);
  
  if (!team || !date || isLoading) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        Loading alerts...
      </div>
    );
  }
  
  return (
    <div className="p-4">
      <div className="flex items-center gap-4 mb-4">
      <h2 className="font-semibold text-lg">Apps used for more than</h2>
        <select
        className="border px-2 py-1 rounded text-sm"
        value={minDuration}
        onChange={(e) => setMinDuration(Number(e.target.value))}
        >
          <option value={1800}>30 mins</option>
          <option value={3600}>1 hour</option>
        </select>
      </div>
      
      <DataTable columns={columns()} data={data} />
      {/* <pre className="mt-4 bg-gray-100 p-2 rounded text-sm text-left overflow-x-auto">
        {JSON.stringify(data, null, 2)}
      </pre> */}
    </div>
  );
  
}
