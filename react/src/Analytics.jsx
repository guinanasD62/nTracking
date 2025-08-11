import { useEffect, useState } from "react";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import AnalyticsBarGraph from "./components/extra/analytics/AnalyticsBarGraph";
import AnalyticsPie from "./components/extra/analytics/AnalyticsPie";
import LineChartOne from "./components/extra/analytics/AnalyticsBargGraphOne";
import AnalyticsTable from "./components/extra/analytics/AnalyticsTable";
import axiosClient from "@/lib/axios-client";
import { Separator } from "./components/ui/separator";
import { TeamAppList } from "./components/extra/team-app-list";
import { DatePicker } from "./components/extra/date-picker";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import TeamWorkHours from "./components/extra/team-work-hours";
import { Skeleton } from "./components/ui/skeleton";
import { useStateContext } from "./context/ContextProvider";

function Analytics() {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();

  return (
    <>
      <div className="flex flex-wrap items-center md:justify-between md:flex-nowrap space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold md:text-2xl">
            Analytics
          </h2>
        </div>
        <div className="shrink ml-auto md:ml-auto lg:ml-auto">
          <DatePicker />
        </div>
      </div>
 
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 sm:grid-cols-1">
      </div>
   
      <div className="mb-4 grid gap-4 md:grid-cols-12 lg:grid-cols-2">
        <div className="col-span-4 md:col-span-6 lg:col-span-1 overflow-x-auto">
          < AnalyticsBarGraph teamId={currentTeam} date={date} />
        </div>
        <div className="col-span-4 md:col-span-6 lg:col-span-1 overflow-x-auto">
       <AnalyticsPie/>
        </div>
      </div>
      <Separator className="my-4" />
      <div className="relative">
        <div >
        <AnalyticsTable/>
        </div>
      </div>
    </>
  );
}
 
export default Analytics;