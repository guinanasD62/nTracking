import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";
import axiosClient from "../../../lib/axios-client";
import moment from "moment";
import { useDashboardContext } from "../../../context/DashboardContextProvider";
import { useStateContext } from "../../../context/ContextProvider";
import LoadingOverlay from "react-loading-overlay-ts";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const CATEGORY_COLORS = {
  "Developer Tools": "#ffd166",
  "File Management": "#ef476f",
  "Browser": "#118ab2",
  "Productivity": "#8338ec",
  Other: "#06d6a0",
};

const CATEGORY_MAPPING = {
  "Visual Studio Code": "Developer Tools",
  "Git Bash": "Developer Tools",
  "Windows Explorer": "File Management",
  "Altap Salamander": "File Management",
  "Microsoft Edge": "Browser",
  "Google Chrome": "Browser",
  "Mozilla Firefox": "Browser",
  "Brave Browser": "Browser",
  "Microsoft Word": "Productivity",
  "Microsoft Excel": "Productivity",
  "Microsoft PowerPoint": "Productivity",
};

const CategoryUsagePieWidget = ({ appData, employees: allEmployees = [] }) => {
  const employees = Array.isArray(allEmployees?.data) ? allEmployees.data : [];
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [empId, setEmpId] = useState("all");  
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const handleEmployeeChange = (id) => setEmpId(id);
  
  useEffect(() => {
    const fetchData = () => {
      if (!currentTeam || !date) return;
      const data = appData?.data || {};
      setLoading(true);
      try {        
        const entries = [
          ...(data.productive || []),
          ...(data.unproductive || []),
          ...(data.neutral || []),
        ];

        const filtered = entries.filter(
          (entry) => empId === "all" || String(entry.userid) === String(empId)
        );

        const categorized = {};
        filtered.forEach((entry) => {
          const app = entry.categoryteam?.header_name || "Unknown";
          const category = CATEGORY_MAPPING[app] || "Other";
          if (!categorized[category]) categorized[category] = 0;
          categorized[category] += entry.duration || 0;
        });

        setSummary(categorized);
      } catch (error) {
        console.error("Pie chart API fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentTeam, date, empId, appData]);

  useEffect(() => {
    if (!summary) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = chartRef.current.getContext("2d");
    const labels = Object.keys(summary);
    const values = Object.values(summary);
    const colors = labels.map((label) => CATEGORY_COLORS[label] || "#cccccc");

    chartInstanceRef.current = new Chart(ctx, {
      type: "pie",
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: colors,
            borderColor: "#fff",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const val = ctx.raw;
                const pct = ((val / total) * 100).toFixed(1);
                return `${ctx.label}: ${(val / 3600).toFixed(2)} hrs (${pct}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      chartInstanceRef.current?.destroy();
      chartInstanceRef.current = null;
    };
  }, [summary]);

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
      <LoadingOverlay active={loading} spinner text="Loading pie chart...">
        <div style={{ width: "100%", maxWidth: 400, margin: "0 auto" }}>
          <canvas ref={chartRef}></canvas>
        </div>
      </LoadingOverlay>
    </div>
  );
};

export default CategoryUsagePieWidget;
