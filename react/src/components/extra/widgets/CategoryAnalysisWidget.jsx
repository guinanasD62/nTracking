import React, { useEffect, useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import moment from "moment";

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
};

const generateColor = (() => {
  const palette = [
    "bg-yellow-300", "bg-red-300", "bg-green-300", "bg-blue-300",
    "bg-purple-300", "bg-pink-300", "bg-indigo-300", "bg-teal-300",
    "bg-orange-300", "bg-gray-400", "bg-lime-300", "bg-emerald-300",
    "bg-cyan-300", "bg-amber-300", "bg-rose-300", "bg-violet-300",
    "bg-sky-300", "bg-fuchsia-300", "bg-lime-200", "bg-stone-300"
  ];
  const colorMap = new Map();
  let index = 0;
  return (key) => {
    if (!colorMap.has(key)) {
      colorMap.set(key, palette[index % palette.length]);
      index++;
    }
    return colorMap.get(key);
  };
})();

const CategoryCard = ({ user, categories, actualTime, productiveTime }) => (
  <Card className="w-full">
    <CardContent className="mt-2 space-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-pink-300 text-white flex items-center justify-center text-sm font-semibold">
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </div>
          <span className="text-sm font-medium">{user.name}</span>
        </div>
        <div className="flex gap-8 text-sm">
          <div className="text-center">
            <div className="text-muted-foreground text-xs">Actual Time</div>
            <div className="font-semibold">{formatTime(actualTime)}</div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground text-xs">Productive Time</div>
            <div className="font-semibold">{formatTime(productiveTime)}</div>
          </div>
        </div>
      </div>

      <div className="flex overflow-hidden rounded h-6">
        {categories.map((cat, idx) => (
          <div
            key={idx}
            className={`text-center text-xs leading-6 text-black ${cat.color}`}
            style={{ width: `${cat.percent}%` }}
          >
            {cat.percent > 4 ? `${cat.percent}%` : ""}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        {categories.map((cat, idx) => (
          <div key={idx} className="flex items-center gap-2 text-xs">
            <div className={`w-3 h-3 rounded ${cat.color}`}></div>
            <span className="text-muted-foreground">{cat.name}</span>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

export default function CategoryAnalysisWidget({ appData, employees: allEmployees = [] }) {
  const employees = Array.isArray(allEmployees?.data) ? allEmployees.data : [];
  const { currentTeam } = useStateContext();
  const { date } = useDashboardContext();

  const processedData = useMemo(() => {
    if (!appData?.data || !Array.isArray(employees)) return [];

    const entries = [
      ...(appData.data?.productive || []),
      ...(appData.data?.unproductive || []),
      ...(appData.data?.neutral || []),
    ];

    const grouped = {};
    entries.forEach((entry) => {
      const uid = entry.userid;
      if (!grouped[uid]) grouped[uid] = [];
      grouped[uid].push(entry);
    });

    return employees.map((emp) => {
      const userApps = grouped[emp.id] || [];
      const summary = {};

      userApps.forEach((app) => {
        const header = app.categoryteam?.header_name || "Other";
        if (!summary[header]) summary[header] = 0;
        summary[header] += app.duration || 0;
      });

      const total = Object.values(summary).reduce((a, b) => a + b, 0);
      const categories = Object.entries(summary).map(([name, duration]) => ({
        name,
        color: generateColor(name),
        percent: total > 0 ? Math.round((duration / total) * 100) : 0,
      }));

      const productiveTime = userApps
        .filter((a) => a.categoryteam?.is_productive === 1)
        .reduce((sum, a) => sum + (a.duration || 0), 0);

      return {
        user: {
          name: `${emp.first_name} ${emp.last_name}`,
        },
        actualTime: total,
        productiveTime,
        categories,
      };
    });
  }, [appData, employees]);

  return (
    <div className="space-y-6">
      {processedData.map((d, idx) => (
        <CategoryCard
          key={idx}
          user={d.user}
          actualTime={d.actualTime}
          productiveTime={d.productiveTime}
          categories={d.categories}
        />
      ))}
    </div>
  );
}
