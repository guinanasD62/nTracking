import { useEffect, useState } from "react";
import {
  Chart,
  PieController,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import LoadingOverlay from "react-loading-overlay-ts";

Chart.register(PieController, ArcElement, Tooltip, Legend, Title);

const AnalyticsPie = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [chartData, setChartData] = useState(null);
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
        // Extract app names and percentages
        const apps = ["category1", "category2", "category3", "category4", "category5"];
        const appNames = apps
          .map((app) => data[0][app]?.header_name)
          .filter((name) => name); 

        const appPercents = apps
          .map((_, index) => data[0][`percent${index + 1}`] || 0);

        // Set the chart data
        setChartData({
          labels: appNames,
          datasets: [
            {
              label: "Work Distribution",
              data: appPercents,
              backgroundColor: [
                `hsl(142.1, 76.2%, 36.3%)`, // Green - Productive
                `hsl(24.6, 95%, 53.1%)`, // Orange - Unproductive
                `hsl(240, 4.8%, 95.9%)`, // Light Grey - Neutral
                `hsl(0, 76%, 55%)`, // Red - New Color
                `hsl(217, 71%, 53%)`, // Blue - New Color
              ],
              hoverOffset: 10,
            },
          ],
        });
      } else {
        // Set default "No data" chart
        setChartData({
          labels: ["No data"],
          datasets: [
            {
              label: "Work Distribution",
              data: [100],
              backgroundColor: ["hsl(240, 4.8%, 95.9%)"],
              hoverOffset: 10,
            },
          ],
        });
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
    if (chartData) {
      try {
        if (Chart.getChart("analytics-pie-chart")) {
          Chart.getChart("analytics-pie-chart").destroy();
        }

        new Chart("analytics-pie-chart", {
          type: "pie",
          data: chartData,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "right",
                align: "center",
                labels: {
                  color: "#333",
                  font: {
                    size: 14,
                    family: "'Open Sans', sans-serif",
                  },
                  boxWidth: 20,
                  padding: 15,
                },
              },
              title: {
                display: true,
                text: "Proportional Application Usage (Percentage)",
                font: {
                  size: 18,
                  family: "'Open Sans', sans-serif",
                  weight: "bold",
                },
                color: "#333",
                padding: {
                  top: 10,
                  bottom: 30,
                },
              },
              tooltip: {
                enabled: true,
                backgroundColor: "#4CAF50",
                titleColor: "#ffffff",
                bodyColor: "#ffffff",
                cornerRadius: 8,
                padding: 12,
                callbacks: {
                  // Customizing tooltip label
                  label: function (tooltipItem) {
                    const value = tooltipItem.raw;
                    return `${value.toFixed(2)}%`; // Add percentage sign to the value
                  },
                },
              },
            },
            layout: {
              padding: {
                right: 20,
              },
            },
          },
        });
      } catch (error) {
        console.error("Error initializing pie chart:", error);
      }
    }
  }, [chartData]);

  return (
    <div className="bg-base-100 rounded-lg border shadow-sm">
      <div className="chart-container overflow-y-auto">
      <LoadingOverlay active={isLoading} spinner text="Loading...">
        <canvas id="analytics-pie-chart" />
      </LoadingOverlay>
      </div>
    </div>
  );
};

export default AnalyticsPie;
