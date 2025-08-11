"use client";

import { useEffect, useState } from "react";
import LoadingOverlay from "react-loading-overlay-ts";
import { v4 as uuidv4 } from "uuid";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Legend,
  Tooltip,
} from "chart.js";
import moment from "moment";

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip
);

const chartConfig = {
  productive: {
    label: "Productive",
    color: "#34d399",
  },
  unproductive: {
    label: "Unproductive",
    color: "#f87171",
  },
  neutral: {
    label: "Neutral",
    color: "#60a5fa",
  },
  nf: {
    label: "No Files",
    color: "#4683b5",
  },
  om: {
    label: "On Meeting",
    color: "#018180",
  },
};
function formatTime(secondss) {
  if (!secondss || isNaN(secondss)) return "0s"; // Handle invalid or undefined inputs
  const hrs = Math.floor(secondss / 3600);
  const mins = Math.floor((secondss % 3600) / 60);
  const secs = secondss % 60;

  let result = [];
  if (hrs > 0) result.push(`${hrs}hr`);
  if (mins > 0) result.push(`${mins}m`);
  if (secs > 0 || result.length === 0) result.push(`${secs}s`);

  return result.join(" ");
}
const prepareChartData = (data) => {
  if (!data || !data.productive) return [];

  const grouped = {};

  // A helper function to process each item in the categories
  const processCategory = (items, type) => {
    items.forEach((app) => {
      // Update to use categoryteam
      if (!app.end_time || !app.time || !app.categoryteam?.header_name) return;

      const endTime = moment(app.end_time, "HH:mm:ss");
      const startTime = moment(app.time, "HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime)).asSeconds();
      if (duration < 0) return; // Skip incorrect time entries

      const headerName = app.categoryteam.header_name;
      const categoryConfig =
        chartConfig[headerName.toLowerCase()] ||
        chartConfig[type.toLowerCase()];

      if (!grouped[headerName]) {
        grouped[headerName] = {
          id: uuidv4(),
          name: headerName,
          icon: app.categoryteam.icon || "",
          abbreviation: app.categoryteam.abbreviation || "",
          totalDuration: 0,
          color: categoryConfig ? categoryConfig.color : "#999999", // Default color if not specified
          type: type,
        };
      }

      grouped[headerName].totalDuration += duration;
    });
  };

  const sumDuration = (items, type) => {
    let totalDuration = 0; // Use 'let' to allow modification
    items.forEach((app) => {
      totalDuration += app.duration; // Accumulate durations
    });

    console.log("Total Neutral Durations: ", totalDuration);
    grouped["Neutral"] = {
      id: uuidv4(),
      name: "Neutral",
      icon: "",
      abbreviation: "Neutral",
      totalDuration: totalDuration,
      color: "#60a5fa",
      type: type,
    };
  };

  const sumOMDuration = (items, type) => {
    if (type === "OM") {
      let totalDuration = 0; // Use 'let' to allow modification
      items.forEach((app) => {
        totalDuration += app.duration; // Accumulate durations
      });

      if (totalDuration > 0) {
        grouped["On Meeting"] = {
          id: uuidv4(),
          name: "On Meeting",
          icon: "",
          abbreviation: "On Meeting",
          totalDuration: totalDuration,
          color: "#018180",
          type: type,
        };
      }
    } else if (type === "NF") {
      let totalDuration = 0; // Use 'let' to allow modification
      items.forEach((app) => {
        totalDuration += app.duration; // Accumulate durations
      });

      console.log("NF: ", totalDuration);

      if (totalDuration > 0) {
        grouped["No Files"] = {
          id: uuidv4(),
          name: "No Files",
          icon: "",
          abbreviation: "No Files",
          totalDuration: totalDuration,
          color: "#4683b5",
          type: type,
        };
      }
    }
  };

  if (data.neutral) sumDuration(data.neutral, "neutral");
  if (data.productive) processCategory(data.productive, "productive");
  if (data.unproductive) processCategory(data.unproductive, "unproductive");
  if (data.om) sumOMDuration(data.om, "OM");
  if (data.nf) sumOMDuration(data.nf, "NF");

  // Convert the aggregated data into an array and sort by total duration
  const groupedArray = Object.values(grouped);
  groupedArray.sort((a, b) => b.totalDuration - a.totalDuration);

  return groupedArray;
};

const AdminProductivityChart = ({ dataraw }) => {
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (dataraw) {
      const processedData = prepareChartData(dataraw);

      setChartData(processedData);
      setIsLoading(false);
    }
  }, [dataraw]);

  useEffect(() => {
    if (chartData.length === 0) {
      console.log("No data to display.");
      return;
    }

    const chartInstance = Chart.getChart("track-chart");
    if (chartInstance) {
      chartInstance.destroy();
    }

    const data = {
      labels: chartData.map((d) => d.name),
      datasets: [
        {
          label: "App Usage Duration",
          data: chartData.map((d) => Math.round(d.totalDuration / 60)),
          backgroundColor: chartData.map((d) => d.color), // Apply dynamic color for each dataset
          borderRadius: 50,
        },
      ],
    };

    new Chart("track-chart", {
      type: "bar",
      data: data,
      options: {
        indexAxis: "y",
        plugins: {
          title: {
            display: false,
            text: "App Usage Duration",
          },
          tooltip: {
            callbacks: {
              label: (tooltipItem) => {
                const durationInMinutes = tooltipItem.raw;
                const formattedDuration = formatTime(durationInMinutes);
                return `${tooltipItem.label}: ${formattedDuration}`;
              },
            },
          },
        },
        responsive: true,
        interaction: {
          intersect: false,
        },
        scales: {
          x: {
            grid: {
              display: true,
              drawBorder: true,
              borderDash: [5, 5],
            },
            ticks: {
              display: true,
              color: "grey",
              font: {
                size: 10,
              },
            },
          },
          y: {
            grid: {
              display: false,
            },
            ticks: {
              display: true,
              padding: 10,
              color: "#000",
              font: {
                size: 11,
              },
            },
          },
        },
      },
    });
  }, [chartData]);

  return (
    <div className="bg-base-100 rounded-lg border shadow-sm">
      <div className="chart-container overflow-y-auto">
        <LoadingOverlay active={isLoading} spinner text="Loading graph...">
          <canvas id="track-chart"></canvas>
        </LoadingOverlay>
      </div>
    </div>
  );
};

export default AdminProductivityChart;
