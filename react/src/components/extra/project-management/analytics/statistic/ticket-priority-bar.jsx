import React, { useState } from "react";
import { Separator } from "@/components/ui/separator";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

// Sample priority counts — replace with your real data
const dailyData = [
  { priority: "None", count: 2 },
  { priority: "Low", count: 5 },
  { priority: "Medium", count: 2 },
  { priority: "High", count: 3 },
  { priority: "Urgent", count: 1 },
];

const monthlyData = [
  { priority: "None", count: 20 },
  { priority: "Low", count: 10 },
  { priority: "Medium", count: 80 },
  { priority: "High", count: 30 },
  { priority: "Urgent", count: 50 },
];

export default function PriorityBar() {
  const [view, setView] = useState("daily");
  const data = view === "daily" ? dailyData : monthlyData;

  return (
    <div style={{ width: "100%", maxWidth: 500, margin: "0 auto" }}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-lg font-semibold">Priority Bar</p>
        <div>
          <button
            onClick={() => setView("daily")}
            className={`mr-2 px-3 py-1 rounded ${
              view === "daily" ? "bg-red-600 text-white" : "bg-gray-200"
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setView("monthly")}
            className={`px-3 py-1 rounded ${
              view === "monthly" ? "bg-red-600 text-white" : "bg-gray-200"
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      <Separator />

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="priority" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#e11d48" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
