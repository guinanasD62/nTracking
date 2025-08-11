import axiosClient from "../../../lib/axios-client";
import React, { useRef, useEffect, useState } from "react";
import { Chart, registerables } from "chart.js";
import LoadingOverlay from "react-loading-overlay-ts";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import moment from "moment";
import { useStateContext } from "../../../context/ContextProvider";
import { useDashboardContext } from "../../../context/DashboardContextProvider";

Chart.register(...registerables);

const WorkTimeEfficiencyWidget = () => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [empId, setEmpId] = useState("all");
  const [employees, setEmployees] = useState([]);
  const [rawData, setRawData] = useState({});
  const [utilization, setUtilization] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    axiosClient
      .get(`/employees/team/status/${currentTeam}`)
      .then(({ data }) => setEmployees(data.data || []))
      .catch((err) => console.log(err));
  }, [currentTeam]);

  const handleEmployeeChange = (id) => {
    setEmpId(id);
  };

  const handleFetchData = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get(`/tracking/apps/employeesdatawcatmweekly`, {
        params: {
          teamid: currentTeam,
          start_date: moment(date).startOf("week").format("YYYY-MM-DD"),
          end_date: moment(date).endOf("week").format("YYYY-MM-DD"),
        },
      });
      setRawData(data?.data || {});
    } catch (error) {
      console.error(`Error fetching data for ${date}: `, error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentTeam) return;
    handleFetchData();
  }, [date, currentTeam, empId]);

  useEffect(() => {
    if (!Object.keys(rawData).length) return;

    const aggregated = {};

    Object.entries(rawData).forEach(([day, users]) => {
      Object.entries(users).forEach(([uid, tasks]) => {
        if (empId !== "all" && parseInt(empId) !== parseInt(uid)) return;

        let productive = 0, unproductive = 0, neutral = 0, nf = 0, om = 0;
        let earliest = null, latest = null;

        tasks.forEach((task) => {
          const start = moment(`${task.date} ${task.time}`, "YYYY-MM-DD HH:mm:ss");
          const end = task.end_time
            ? moment(`${task.date} ${task.end_time}`, "YYYY-MM-DD HH:mm:ss")
            : start.clone();

          if (!earliest || start.isBefore(earliest)) earliest = start;
          if (!latest || end.isAfter(latest)) latest = end;

          const duration = task.duration || 0;
          const cat = task.categoryteam?.is_productive;

          if (cat === 1) productive += duration;
          else if (cat === 0) unproductive += duration;
          else if (cat === 2) neutral += duration;

          if (task.is_nofile) nf += duration;
          if (task.is_onmeeting) om += duration;
        });

        const totalSeconds = earliest && latest ? moment.duration(latest.diff(earliest)).asSeconds() : 0;
        const tracked = productive + unproductive + neutral + nf + om;
        const idle = Math.max(totalSeconds - tracked, 0);

        if (!aggregated[day]) {
          aggregated[day] = {
            productive: 0,
            unproductive: 0,
            neutral: 0,
            meeting: 0,
            nofile: 0,
            idle: 0,
            total: 0,
          };
        }

        aggregated[day].productive += productive / 3600;
        aggregated[day].unproductive += unproductive / 3600;
        aggregated[day].neutral += neutral / 3600;
        aggregated[day].meeting += om / 3600;
        aggregated[day].nofile += nf / 3600;
        aggregated[day].idle += idle / 3600;
        aggregated[day].total += (productive + unproductive + neutral + nf + om + idle) / 3600;
      });
    });

    const labels = Object.keys(aggregated).sort();
    const dataset = (key) => labels.map((d) => aggregated[d]?.[key] ?? 0);

    setUtilization({
      labels,
      datasets: [
        {
          label: "Idle Time",
          data: dataset("idle"),
          backgroundColor: "rgba(244, 67, 54, 0.2)",
          borderColor: "rgba(244, 67, 54, 1)",
          fill: true,
          stack: "stack1",
          yAxisID: "y-stacked",
        },
        {
          label: "Neutral Time",
          data: dataset("neutral"),
          backgroundColor: "rgba(255, 235, 59, 0.2)",
          borderColor: "rgba(255, 235, 59, 1)",
          fill: true,
          stack: "stack1",
          yAxisID: "y-stacked",
        },
        {
          label: "Unproductive Time",
          data: dataset("unproductive"),
          backgroundColor: "rgba(255, 87, 34, 0.2)",
          borderColor: "rgba(255, 87, 34, 1)",
          fill: true,
          stack: "stack1",
          yAxisID: "y-stacked",
        },
        {
          label: "Productive Time",
          data: dataset("productive"),
          backgroundColor: "rgba(103, 58, 183, 0.2)",
          borderColor: "rgba(103, 58, 183, 1)",
          fill: true,
          stack: "stack1",
          yAxisID: "y-stacked",
        },
        {
          label: "Actual Time",
          data: labels.map(
            (d) => aggregated[d].productive + aggregated[d].neutral + aggregated[d].meeting + aggregated[d].nofile
          ),
          borderColor: "rgba(33, 150, 243, 1)",
          fill: false,
          yAxisID: "y-lines",
          borderWidth: 2,
        },
        {
          label: "Total Time",
          data: labels.map((d) => aggregated[d].total),
          borderColor: "rgba(0, 200, 83, 1)",
          fill: false,
          yAxisID: "y-lines",
          borderWidth: 2,
        },
      ],
    });
  }, [rawData, empId]);

  useEffect(() => {
    if (!utilization.labels.length) return;

    const frame = requestAnimationFrame(() => {
      const canvas = chartRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (chartInstanceRef.current) {
        chartInstanceRef.current.data.labels = utilization.labels;
        chartInstanceRef.current.data.datasets = utilization.datasets;
        chartInstanceRef.current.update();
        return;
      }

      chartInstanceRef.current = new Chart(ctx, {
        type: "line",
        data: {
          labels: utilization.labels,
          datasets: utilization.datasets,
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "top" },
            title: { display: true, text: "Work Time Efficiency" },
          },
          interaction: { mode: "index", intersect: false },
          scales: {
            x: { stacked: true },
            "y-stacked": {
              stacked: true,
              title: { display: true, text: "Hours (Stacked)" },
              position: "left",
              beginAtZero: true,
            },
            "y-lines": {
              stacked: false,
              title: { display: true, text: "Hours (Total/Actual)" },
              position: "right",
              beginAtZero: true,
              suggestedMax: 50,
            },
          },
        },
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      chartInstanceRef.current?.destroy();
      chartInstanceRef.current = null;
    };
  }, [utilization]);

  return (
    <div style={{ width: "100%", padding: "1rem" }}>
      <div
        style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}
      >
        <Select onValueChange={handleEmployeeChange} defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Members" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Members</SelectItem>
            {employees.map((m) => (
              <SelectItem key={m.id} value={m.id.toString()}>
                {`${m.first_name} ${m.last_name}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div style={{ width: "100%", height: "400px" }}>
        <LoadingOverlay active={loading} spinner text="Loading graph...">
          <canvas ref={chartRef}></canvas>
        </LoadingOverlay>
      </div>
    </div>
  );
};

export default WorkTimeEfficiencyWidget;
