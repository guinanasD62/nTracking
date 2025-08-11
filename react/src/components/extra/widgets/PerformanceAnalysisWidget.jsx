import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

export default function PerformanceAnalysisWidget({ appData, employees: allEmployees = [] }) {
  const employees = Array.isArray(allEmployees?.data) ? allEmployees.data : [];
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [empId, setEmpId] = useState("all");
  const [points, setPoints] = useState([]);

  useEffect(() => {
    if (!appData) return;
    const fetchPoints = () => {
      if (!appData?.data || !allEmployees?.data) return;

      const productivityMap = {};

      // Consolidate durations by employee
      ["productive", "unproductive", "neutral", "nf"].forEach((key) => {
        (appData.data[key] || []).forEach((entry) => {
          const id = entry.userid;
          if (!productivityMap[id]) {
            productivityMap[id] = {
              productive: 0,
              neutral: 0,
              nofile: 0,
              meeting: 0,
            };
          }

          if (key === "productive") {
            productivityMap[id].productive += entry.duration || 0;
          } else if (key === "neutral") {
            productivityMap[id].neutral += entry.duration || 0;
          } else if (key === "nf") {
            productivityMap[id].nofile += entry.duration || 0;
          }
        });
      });

      const scatterData = employees
        .filter((emp) => empId === "all" || emp.id.toString() === empId)
        .map((emp) => {
          const p = productivityMap[emp.id] || {};
          const active = ((p.meeting || 0) + (p.neutral || 0) + (p.nofile || 0)) / 3600;
          const productive = (p.productive || 0) / 3600;
          return {
            x: productive,
            y: active,
            label: `${emp.first_name} ${emp.last_name}`,
          };
        });

      setPoints(scatterData);
    };

    fetchPoints();
  }, [appData?.data, empId, allEmployees?.data]);

  useEffect(() => {
    if (!points.length) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = chartRef.current.getContext("2d");

    chartInstanceRef.current = new Chart(ctx, {
      type: "scatter",
      data: {
        datasets: [
          {
            label: "Performance",
            data: points,
            backgroundColor: "#f87171",
            borderWidth: 1,
            pointRadius: 6,
          },
          {
            label: "Horizontal Axis",
            data: [{ x: 0, y: 35 }, { x: 50, y: 35 }],
            borderColor: "#ef4444",
            borderWidth: 1,
            showLine: true,
            pointRadius: 0,
            parsing: false,
          },
          {
            label: "Vertical Axis",
            data: [{ x: 25, y: 0 }, { x: 25, y: 70 }],
            borderColor: "#ef4444",
            borderWidth: 1,
            showLine: true,
            pointRadius: 0,
            parsing: false,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.raw.label || ""}: ${ctx.raw.x.toFixed(1)}h productive, ${ctx.raw.y.toFixed(1)}h active`,
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: "PRODUCTIVE TIME" },
            min: 0,
            max: 50,
          },
          y: {
            title: { display: true, text: "ACTIVE TIME" },
            min: 0,
            max: 70,
          },
        },
      },
    });
  }, [points]);

  return (
    <div style={{ width: "100%", padding: "1rem" }}>
      <div className="flex justify-end gap-4 mb-4">
        <Select onValueChange={setEmpId} defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Members" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Members</SelectItem>
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id.toString()}>
                {emp.first_name} {emp.last_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full rounded bg-white" style={{ height: "360px" }}>
        <canvas ref={chartRef} className="w-full h-full" />
      </div>
    </div>
  );
}
