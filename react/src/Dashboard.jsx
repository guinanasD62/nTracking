import { useEffect, useState, createElement } from "react";
import { useDashboardContext } from "@/context/DashboardContextProvider";
// import ActivityChart from "./components/ActivityChart";
import ProductivityChart from "./components/ProductivityChart";
import axiosClient from "@/lib/axios-client";

import { Button } from "./components/ui/button";
import { Settings } from "lucide-react";
import { ScrollArea } from "./components/ui/scroll-area";
import { Separator } from "./components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";

import { handleAllocateTime, CandleData, secondsToHuman } from "./lib/timehash";

import WidgetSidebar from "./components/layout/WidgetSideBar";
import SummaryWidget from "./components/extra/widgets/SummaryWidget";
import PerformanceAnalysisWidget from "./components/extra/widgets/PerformanceAnalysisWidget";
import WorkTimeEfficiencyWidget from "./components/extra/widgets/WorkTimeEfficiencyWidget";
import CategoryAnalysisWidget from "./components/extra/widgets/CategoryAnalysisWidget";
import ProductivityAnalysisWidget from "./components/extra/widgets/ProductivityAnalysisWidget";
import ProductivityUsagePieWidget from "./components/extra/widgets/ProductivityUsagePieWidget";
import CategoryUsagePieWidget from "./components/extra/widgets/CategoryUsagePieWidget";
import AppUsagePieWidget from "./components/extra/widgets/AppUsagePieWidget";
import ActualTimeAnalysisWidget from "./components/extra/widgets/ActualTimeAnalysisWidget";
import WeeklySummaryWidget from "./components/extra/widgets/WeeklySummaryWidget";
import ProductivityAverageWidget from "./components/extra/widgets/ProductivityAverageWidget";
import ProductivityAverageTeamWidget from "./components/extra/widgets/ProductivityAverageTeamWidget";
import InOutTimeAnalysisWidget from "./components/extra/widgets/InOutTimeAnalysisWidget";

import { TeamAppList } from "./components/extra/team-app-list";
import { DatePicker } from "./components/extra/date-picker";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import TeamWorkHours from "./components/extra/team-work-hours";
import { Skeleton } from "./components/ui/skeleton";
import { useStateContext } from "./context/ContextProvider";
import AlertTable from "./components/extra/suspicious-alert/alert";

const CATEGORY = ["Unproductive", "Productive", "Neutral"];

function Dashboard() {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [productivity, setProductivity] = useState([]);
  const [rawApps, setRawApps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showWidgetSidebar, setShowWidgetSidebar] = useState(false);
  const [addedWidgets, setAddedWidgets] = useState([]);
  const [employeeTimes, setEmployeeTimes] = useState({});
  const [employeesData, setEmployeesData] = useState([]);
  const [widgetAppData, setWidgetAppData] = useState([]);

  const userRole = localStorage.getItem("USERTYPE");

  const [appList, setAppList] = useState({
    Productive: [],
    Unproductive: [],
    Neutral: [],
  });

  const [total, setTotal] = useState({
    productiveHrs: 0,
    unproductiveHrs: 0,
    neutralHrs: 0,
    idleHrs: 0,
    actualHrs: 0,
    totalHrs: 0,
    late: 0,
    absent: 0,
    present: 0,
  });

  useEffect(() => {
    let tmpTotal = { ...total };
    let productiveHrs = 0;
    let unproductiveHrs = 0;
    let neutralHrs = 0;
    let idleHrs = 0;
    let actualHrs = 0;
    let totalHrs = 0;

    appList.Productive.forEach((app) => {
      productiveHrs += app.totalTime;
    });
    appList.Unproductive.forEach((app) => {
      unproductiveHrs += app.totalTime;
    });
    appList.Neutral.forEach((app) => {
      neutralHrs += app.totalTime;
    });

    Object.keys(employeeTimes).forEach((employeeId) => {
      const { startTime, endTime, productive, unproductive, neutral } =
        employeeTimes[employeeId];
      const totalSeconds = moment.duration(endTime.diff(startTime)).asSeconds();
      idleHrs += totalSeconds - (productive + unproductive + neutral);
    });

    actualHrs = productiveHrs + unproductiveHrs + neutralHrs;
    totalHrs = productiveHrs + unproductiveHrs + neutralHrs + idleHrs;

    setTotal({
      ...tmpTotal,
      productiveHrs: secondsToHuman(productiveHrs),
      unproductiveHrs: secondsToHuman(unproductiveHrs),
      neutralHrs: secondsToHuman(neutralHrs),
      idleHrs: secondsToHuman(idleHrs),
      actualHrs: secondsToHuman(actualHrs),
      totalHrs: secondsToHuman(totalHrs),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appList.Productive, appList.Unproductive, appList.Neutral, currentTeam]);

  // App Listing
  useEffect(() => {
    setIsLoading(true);
    if (!currentTeam || userRole === "BU") return;
    axiosClient
      .post("/dashboard/apps", {
        date: date,
        teamId: currentTeam,
      })
      .then(async ({ data }) => {
        let listApps = {
          Productive: [],
          Unproductive: [],
          Neutral: [],
        };
        let tmp = [];
        setRawApps(data.data);
        let dataLength = data.data.length;
        let cleanCandle = CandleData(
          data.data[0]?.time,
          data.data[dataLength - 1]?.time,
          date
        ).map((candle) => {
          return {
            label: candle,
            value: 0,
            category: { productive: 0, unproductive: 0, neutral: 0 },
          };
        });

        if (data.data.length === 1) return;
        let { clonedSticks } = handleAllocateTime(data.data, cleanCandle);

        const newEmployeeTimes = {};
        await data.data.forEach((app) => {
          if (app.end_time === null) return;
          let endTime = moment(app.end_time, "H:mm:ss");
          let startTime = moment(app.time, "H:mm:ss");
          let totalTime = moment.duration(endTime.diff(startTime)).asSeconds();

          const employeeId = app.userid;
          if (!newEmployeeTimes[employeeId]) {
            newEmployeeTimes[employeeId] = {
              productive: 0,
              unproductive: 0,
              neutral: 0,
              startTime,
              endTime,
            };
          } else {
            if (startTime.isBefore(newEmployeeTimes[employeeId].startTime)) {
              newEmployeeTimes[employeeId].startTime = startTime;
            }
            if (endTime.isAfter(newEmployeeTimes[employeeId].endTime)) {
              newEmployeeTimes[employeeId].endTime = endTime;
            }
          }

          if (app.category.is_productive === 1) {
            newEmployeeTimes[employeeId].productive += totalTime;
          } else if (app.category.is_productive === 0) {
            newEmployeeTimes[employeeId].unproductive += totalTime;
          } else {
            newEmployeeTimes[employeeId].neutral += totalTime;
          }

          if (tmp.includes(app.category.header_name)) {
            let index = listApps[
              CATEGORY[app.category.is_productive]
            ].findIndex((x) => {
              return x.name === app.category.header_name;
            });
            listApps[CATEGORY[app.category.is_productive]][index].totalTime +=
              totalTime;
          } else {
            listApps[CATEGORY[app.category.is_productive]].push({
              id: uuidv4(),
              name: app.category.header_name,
              startTime: startTime,
              endTime: endTime,
              totalTime: totalTime,
              abbreviation: app.category.abbreviation,
              icon: app.category.icon,
            });
            tmp.push(app.category.header_name);
          }
        });

        setEmployeeTimes(newEmployeeTimes);
        setProductivity(clonedSticks);
        setAppList(listApps);
      })
      .then(() => setIsLoading(false));
  }, [date, currentTeam]);

  const handleTotalChange = (newTotal) => {
    setTotal(newTotal);
  };  

  useEffect(() => {
    const fetchAllDataMembers = async () => {
      if (!currentTeam || !date || userRole === "BU") return null;
      try {
        const { data } = await axiosClient.get(`/employees/team/status/${currentTeam}`);
        setEmployeesData(data);
        return data; // return new employee data
      } catch (e) {
        console.error("Error loading employees data", e);
        return null;
      }
    };

    const fetchAllData = async () => {
      if (!currentTeam || !date || userRole === "BU") return;
      try {
        const { data } = await axiosClient.get(`/tracking/apps/employeesdatawcatm`, {
          params: {
            teamid: currentTeam,
            date: moment(date).format("YYYY-MM-DD"),
          },
        });
        setWidgetAppData(data);
      } catch (e) {
        console.error("Error loading widget data", e);
      }
    };

    const init = async () => {
      setIsLoading(true);
      setEmployeesData([]);
      setWidgetAppData([]);
      await fetchAllDataMembers(); // make sure employees first
      await fetchAllData();        // only then widgetAppData
      setIsLoading(false);
    };

    init();
  }, [date, currentTeam]);


  const widgetComponents = {
    "Summary": SummaryWidget,
    "Performance Analysis": PerformanceAnalysisWidget,
    "Work-Time Efficiency": WorkTimeEfficiencyWidget,
    "Category Analysis": CategoryAnalysisWidget,
    "Productivity Analysis": ProductivityAnalysisWidget,
    "Productivity Usage Pie": ProductivityUsagePieWidget,
    "Category Usage Pie": CategoryUsagePieWidget,
    "App Usage Pie": AppUsagePieWidget,
    "Actual Time Analysis": ActualTimeAnalysisWidget,
    "Weekly Summary": WeeklySummaryWidget,
    "Monthly Productivity Average": ProductivityAverageWidget,
    "In And Out Time Analysis": InOutTimeAnalysisWidget
  };

  async function loadUserWidgets() {
    try {
      const [allRes, userRes] = await Promise.all([
        axiosClient.get("/dashboard/all-widgets"),
        axiosClient.get("/dashboard/widgets"),
      ]);

      const userWidgetIds = userRes.data.data;

      const mergedWidgets = allRes.data.data.map((widget) => ({
        ...widget,
        added: userWidgetIds.includes(widget.id),
      }));

      const selectedWidgets = userWidgetIds
        .map((id) => mergedWidgets.find((widget) => widget.id === id))
        .filter(Boolean);

      setAddedWidgets(selectedWidgets);
    } catch (error) {
      console.error(
        "Failed to load user widgets:",
        error.response?.data || error.message
      );
    }
  }

  useEffect(() => {
    if (userRole !== "BU") {
      loadUserWidgets();
    }
  }, []);

  const handleAddWidget = (widget) => {
    setAddedWidgets((prev) =>
      prev.some((w) => w.id === widget.id) ? prev : [...prev, widget]
    );
  };

  const handleRemoveWidget = (widgetId) => {
    setAddedWidgets((prev) => prev.filter((w) => w.id !== widgetId));
  };

  // Rendering logic for different user roles
  if (userRole === "BU") {
    // If the user role is "BU" (Business Unit), only display the Monthly Productivity Average
    return (
      <div className="flex flex-col items-center justify-center space-y-6">
        {/* Header Section */}
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold">Monthly Productivity Average</h2>
        </div>

        {/* Monthly Productivity Average Widget */}
        <ProductivityAverageTeamWidget />
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center md:justify-between md:flex-nowrap space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold md:text-2xl">Dashboard</h2>
        </div>
        <div className="shrink ml-auto md:ml-auto lg:ml-auto flex flex-col gap-2">
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowWidgetSidebar(true)}
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage Widgets
            </Button>
          </div>
          <DatePicker />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 sm:grid-cols-1">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Productive Hours
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {!isLoading ? (
                total.productiveHrs
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="32"
              width="40"
              viewBox="0 0 640 512"
            >
              <path d="M184 48H328c4.4 0 8 3.6 8 8V96H176V56c0-4.4 3.6-8 8-8zm-56 8V96H64C28.7 96 0 124.7 0 160v96H192 352h8.2c32.3-39.1 81.1-64 135.8-64c5.4 0 10.7 .2 16 .7V160c0-35.3-28.7-64-64-64H384V56c0-30.9-25.1-56-56-56H184c-30.9 0-56 25.1-56 56zM320 352H224c-17.7 0-32-14.3-32-32V288H0V416c0 35.3 28.7 64 64 64H360.2C335.1 449.6 320 410.5 320 368c0-5.4 .2-10.7 .7-16l-.7 0zm320 16a144 144 0 1 0 -288 0 144 144 0 1 0 288 0zM496 288c8.8 0 16 7.2 16 16v48h32c8.8 0 16 7.2 16 16s-7.2 16-16 16H496c-8.8 0-16-7.2-16-16V304c0-8.8 7.2-16 16-16z" />
            </svg>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">{total.late}</div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="32"
              width="40"
              viewBox="0 0 384 512"
            >
              <path d="M0 24C0 10.7 10.7 0 24 0H360c13.3 0 24 10.7 24 24s-10.7 24-24 24h-8V67c0 40.3-16 79-44.5 107.5L225.9 256l81.5 81.5C336 366 352 404.7 352 445v19h8c13.3 0 24 10.7 24 24s-10.7 24-24 24H24c-13.3 0-24-10.7-24-24s10.7-24 24-24h8V445c0-40.3 16-79 44.5-107.5L158.1 256 76.5 174.5C48 146 32 107.3 32 67V48H24C10.7 48 0 37.3 0 24zM110.5 371.5c-3.9 3.9-7.5 8.1-10.7 12.5H284.2c-3.2-4.4-6.8-8.6-10.7-12.5L192 289.9l-81.5 81.5zM284.2 128C297 110.4 304 89 304 67V48H80V67c0 22.1 7 43.4 19.8 61H284.2z" />
            </svg>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">{total.absent}</div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="32"
              width="40"
              viewBox="0 0 640 512"
            >
              <path d="M38.8 5.1C28.4-3.1 13.3-1.2 5.1 9.2S-1.2 34.7 9.2 42.9l592 464c10.4 8.2 25.5 6.3 33.7-4.1s6.3-25.5-4.1-33.7L381.9 274c48.5-23.2 82.1-72.7 82.1-130C464 64.5 399.5 0 320 0C250.4 0 192.4 49.3 178.9 114.9L38.8 5.1zM545.5 512H528L284.3 320h-59C136.2 320 64 392.2 64 481.3c0 17 13.8 30.7 30.7 30.7H545.3l.3 0z" />
            </svg>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">{total.present}</div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="32"
              width="40"
              viewBox="0 0 640 512"
            >
              <path d="M96 128a128 128 0 1 1 256 0A128 128 0 1 1 96 128zM0 482.3C0 383.8 79.8 304 178.3 304h91.4C368.2 304 448 383.8 448 482.3c0 16.4-13.3 29.7-29.7 29.7H29.7C13.3 512 0 498.7 0 482.3zM625 177L497 305c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L591 143c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z" />
            </svg>
          </CardContent>
        </Card>
      </div>
      {/* Adjust here */}
      <div className="mb-4 grid gap-4 md:grid-cols-12 lg:grid-cols-2">
        <div className="col-span-4 md:col-span-6 lg:col-span-1 overflow-x-auto">
          <ProductivityChart
            productivity={productivity}
            rawApps={rawApps}
            appList={appList}
            lastId={null}
            isLoading={isLoading}
          />
        </div>
        <Card className="col-span-4 md:col-span-4 lg:col-span-1">
          {/* <CardHeader className={"px-2 p-4 md:p-4 lg:p-6"}>
            <CardTitle>Employee Work Hours</CardTitle>
          </CardHeader> */}
          <CardContent className={"h-full w-full p-2 md:p-4 lg:p-6"}>
            <ScrollArea>
              <TeamWorkHours
                handleTotalChange={handleTotalChange}
                productive={total.productiveHrs}
              />
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-4" />
      <div className="mt-6 space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">
          Application List
        </h2>
        <p className="text-sm text-muted-foreground">
          Lists of all applications used by the team.
        </p>
      </div>
      <Separator className="my-4" />
      <div className="relative">
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3 sm:grid-cols-1">
          <TeamAppList
            title={"Productive apps"}
            apps={appList.Productive}
            className={"bg-success text-success-foreground"}
          />
          <TeamAppList
            title={"Unproductive apps"}
            apps={appList.Unproductive}
            className={"bg-warning text-warning-foreground"}
          />
          <TeamAppList
            title={"Neutral apps"}
            apps={appList.Neutral}
            className={"bg-muted text-muted-foreground"}
          />
        </div>

        {addedWidgets.length > 0 && (
          <div className="mt-6">
            {addedWidgets.map((widget) => {
              const WidgetComponent = widgetComponents[widget.title];
              if (!WidgetComponent || !currentTeam) return null;

              return (
                <Card className="mt-6" key={widget.id}>
                  <CardHeader>
                    <CardTitle>{widget.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {createElement(WidgetComponent, {
                      key: currentTeam,
                      total,
                      employees: employeesData,
                      appList: widgetAppData?.data,
                      appData: widgetAppData,
                      isLoading,
                      date,
                      teamid: currentTeam,
                    })}
                  </CardContent>                  
                </Card>
              );
            })}
          </div>
        )}

        {showWidgetSidebar && (
          <WidgetSidebar
            onClose={() => setShowWidgetSidebar(false)}
            onAddWidget={handleAddWidget}
            onRemoveWidget={handleRemoveWidget}
          />
        )}
      </div>
      <Separator className="my-4" />
      <AlertTable team={currentTeam} date={date} />
    </>
  );
}

export default Dashboard;
