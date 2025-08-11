"use client";

import { useEffect, useState } from "react";
import LoadingOverlay from "react-loading-overlay-ts";
import {
  Chart,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import moment from "moment";
import axiosClient from "@/lib/axios-client";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";

Chart.register(ArcElement, Tooltip, Legend);

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0s";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  let result = [];
  if (hrs > 0) result.push(`${hrs}h`);
  if (mins > 0) result.push(`${mins}m`);
  if (secs > 0 || result.length === 0) result.push(`${secs}s`);
  return result.join(" ");
}

const getRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const prepareChartData = (data) => {
  const grouped = {};

  const processCategory = (items, type) => {
    items.forEach((app) => {
      if (!app.end_time || !app.time || !app.categoryteam?.header_name) return;
      const endTime = moment(app.end_time, "HH:mm:ss");
      const startTime = moment(app.time, "HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime)).asSeconds();
      if (duration < 0) return;
      const headerName = app.categoryteam.header_name;
      if (!grouped[headerName]) {
        grouped[headerName] = {
          name: headerName,
          totalDuration: 0,
          color: getRandomColor(),
        };
      }
      grouped[headerName].totalDuration += duration;
    });
  };

  const sumSimple = (items, label, color) => {
    let total = 0;
    items.forEach((item) => (total += item.duration));
    if (!grouped[label] && total > 0) {
      grouped[label] = {
        name: label,
        totalDuration: total,
        color: color || getRandomColor(),
      };
    } else if (grouped[label]) {
      grouped[label].totalDuration += total;
    }
  };

  processCategory(data.productive || [], "productive");
  processCategory(data.unproductive || [], "unproductive");
  sumSimple(data.neutral || [], "Neutral", "#60a5fa");
  sumSimple(data.om || [], "On Meeting", "#018180");
  sumSimple(data.nf || [], "No Files", "#4683b5");

  return Object.values(grouped).sort((a, b) => b.totalDuration - a.totalDuration);
};

const AppUsagePieWidget = ({ appData, employees: allEmployees = [] }) => {
  const employees = Array.isArray(allEmployees?.data) ? allEmployees.data : [];
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [empId, setEmpId] = useState("all");

  const handleEmployeeChange = (id) => setEmpId(id);

  useEffect(() => {
    const fetchAll = () => {
      if (!currentTeam || !date) return;
      const data = appData?.data || {};
      setIsLoading(true);
      try {
        const entries = [
          ...(data.productive || []),
          ...(data.unproductive || []),
          ...(data.neutral || []),
        ];   
        const filtered = {
          productive: (data.productive || []).filter(app => empId === "all" || String(app.userid) === String(empId)),
          unproductive: (data.unproductive || []).filter(app => empId === "all" || String(app.userid) === String(empId)),
          neutral: (data.neutral || []).filter(app => empId === "all" || String(app.userid) === String(empId)),
          nf: (data.nf || []).filter(app => empId === "all" || String(app.userid) === String(empId)),
          om: (data.om || []).filter(app => empId === "all" || String(app.userid) === String(empId)),
        };     
        const processed = prepareChartData(filtered);
        setChartData(processed);
      } catch (error) {
        console.error("Error loading chart data", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (currentTeam) fetchAll();
  }, [currentTeam, date, empId, appData]);

  useEffect(() => {
    //if (chartData.length === 0) return;

    const chartInstance = Chart.getChart("app-chart");
    if (chartInstance) chartInstance.destroy();

    const data = {
      labels: chartData.map((d) => d.name),
      datasets: [
        {
          label: "App Usage Duration",
          data: chartData.map((d) => d.totalDuration),
          backgroundColor: chartData.map((d) => d.color),
        },
      ],
    };

    new Chart("app-chart", {
      type: "pie",
      data,
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: true,
            position: "bottom",
          },
          tooltip: {
            callbacks: {
              label: (tooltipItem) => {
                const seconds = data.datasets[0].data[tooltipItem.dataIndex];
                return `${tooltipItem.label}: ${formatTime(seconds)}`;
              },
            },
          },
        },
      },
    });
  }, [chartData]);

  return (
    <div style={{ padding: "1rem", backgroundColor: "#fff", borderRadius: "1rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <Select onValueChange={handleEmployeeChange} defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Members" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Members</SelectItem>
            {employees.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {`${m.first_name} ${m.last_name}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div style={{ padding: "1rem", backgroundColor: "#fff", borderRadius: "1rem" }}>
        <LoadingOverlay active={isLoading} spinner text="Loading pie chart...">
          <div style={{ width: "100%", maxWidth: 400, margin: "0 auto" }}>
            <canvas id="app-chart"></canvas>
          </div>
        </LoadingOverlay>
      </div>
    </div>
  );
};

export default AppUsagePieWidget;
