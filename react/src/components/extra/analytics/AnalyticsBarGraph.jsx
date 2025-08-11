import { useEffect, useState } from "react";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Legend,
  Tooltip,
} from "chart.js";
import LoadingOverlay from "react-loading-overlay-ts";
import axiosClient from "@/lib/axios-client";
import moment from "moment";

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip
);

const COLORS = {
  productive: "142.1 76.2% 36.3%", // Color for the bars
};

const AnalyticsBarGraph = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [dataLabel, setDataLabel] = useState([]);
  const [productive, setProductive] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    if (!currentTeam || !date) {
      console.error("currentTeam or date is not set!");
      return;
    }

    setIsLoading(true);
    try {
      const formattedDate = moment(date).format("YYYY-MM-DD");

      const response = await axiosClient.get(`/analytics-team/${formattedDate}/${currentTeam}`);
      const data = response.data.data;

      if (data.length > 0) {
        const apps = ["category1", "category2", "category3", "category4", "category5"]; // Include category5
        const appNames = apps.map((app) => data[0][app]?.header_name || "Unknown");

        const appTimes = apps.map((app, index) => {
          const seconds = data[0][`hrs${index + 1}`] || 0;
          const hours = (seconds / 3600).toFixed(2);
          return hours;
        });

        setDataLabel(appNames);
        setProductive(appTimes);
      }
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentTeam, date]);

  useEffect(() => {
    if (Chart.getChart("track-chart")) {
      Chart.getChart("track-chart").destroy();
    }

    const data = {
      labels: dataLabel,
      datasets: [
        {
          label: "Productivity",
          data: productive,
          backgroundColor: `hsl(${COLORS.productive})`,
          stack: "productive",
        },
      ],
    };

    // Create a new chart instance with the updated data
    new Chart("track-chart", {
      type: "bar",
      data: data,
      options: {
        plugins: {
          title: {
            display: true,
            text: "Proportional Application Usage (Hours)",
          },
        },
        tooltip: {
          enabled: true,
          callbacks: {
            label: function (context) {
              let value = context.raw;

              if (value !== undefined && value !== null) {
                return `${value.toFixed(2)} hours`;
              } else {
                return "No data available";
              }
            },
          },
        },
        responsive: true,
        interaction: {
          intersect: false,
        },
        scales: {
          x: {
            stacked: true,
            grid: {
              drawBorder: true,
              display: true,
              drawOnChartArea: true,
              drawTicks: true,
              borderDash: [5, 5],
            },
            ticks: {
              display: true,
              color: "grey",
              padding: 20,
            },
          },
          y: {
            stacked: true,
            grid: {
              display: true,
              drawBorder: false,
              drawOnChartArea: true,
              drawTicks: false,
              borderDash: [5, 5],
            },
            ticks: {
              beginAtZero: true,
              display: true,
              padding: 5,
              color: "#000",
              font: {
                size: 11,
                family: "Open Sans",
                style: "normal",
                lineHeight: 2,
              },
            },
          },
        },
      },
    });
  }, [dataLabel, productive]);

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

export default AnalyticsBarGraph;
