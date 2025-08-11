import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import { useEffect, useState } from "react";
import LoadingOverlay from "react-loading-overlay-ts";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from "chart.js";
import axiosClient from "@/lib/axios-client";
import moment from "moment";

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const COLORS = ["#3498db", "#2ecc71", "#e74c3c", "#9b59b6", "#95a5a6"];

const getAnalyticsData = async (date, currentTeam) => {
  const { data } = await axiosClient.get(
    `/analytics/${moment(date).format("YYYY-MM-DD")}/${currentTeam}`
  );
  return data.data;
};

const TopFiveAppsChart = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [dataLabel, setDataLabel] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);

    getAnalyticsData(date, currentTeam)
      .then((teamAnalytics) => {
        const labels = [];
        const appData = {
          appid1: [],
          appid2: [],
          appid3: [],
          appid4: [],
          others: [],
        };

        teamAnalytics.forEach((entry) => {
          labels.push(entry.employee.first_name);
          appData.appid1.push(entry.hrs1 / 3600); // Convert seconds to hours
          appData.appid2.push(entry.hrs2 / 3600);
          appData.appid3.push(entry.hrs3 / 3600);
          appData.appid4.push(entry.hrs4 / 3600);
          appData.others.push(entry.hrs5 / 3600); // Group appid5 as "Others"
        });

        setDataLabel(labels);
        setDatasets([
          {
            label: "App 1",
            data: appData.appid1,
            backgroundColor: COLORS[0],
          },
          {
            label: "App 2",
            data: appData.appid2,
            backgroundColor: COLORS[1],
          },
          {
            label: "App 3",
            data: appData.appid3,
            backgroundColor: COLORS[2],
          },
          {
            label: "App 4",
            data: appData.appid4,
            backgroundColor: COLORS[3],
          },
          {
            label: "Others",
            data: appData.others,
            backgroundColor: COLORS[4],
          },
        ]);
      })
      .finally(() => setIsLoading(false));
  }, [date, currentTeam]);

  useEffect(() => {
    try {
      if (Chart.getChart("top-apps-chart")) {
        Chart.getChart("top-apps-chart").destroy();
      }

      const chartData = {
        labels: dataLabel,
        datasets: datasets,
      };

      new Chart("top-apps-chart", {
        type: "bar",
        data: chartData,
        options: {
          responsive: true,
          plugins: {
            tooltip: {
              callbacks: {
                label: function (context) {
                  return `${context.dataset.label}: ${context.raw.toFixed(
                    2
                  )} hours`;
                },
              },
            },
          },
          scales: {
            x: {
              title: {
                display: true,
                text: "Users",
              },
            },
            y: {
              title: {
                display: true,
                text: "Time Spent (Hours)",
              },
              ticks: {
                beginAtZero: true,
              },
            },
          },
        },
      });
    } catch (error) {
      console.log(error);
    }
  }, [dataLabel, datasets]);

  return (
    <div className="bg-base-100 rounded-lg border shadow-sm">
      <div className="chart-container overflow-y-auto">
        <LoadingOverlay active={isLoading} spinner text="Loading chart...">
          <canvas id="top-apps-chart"></canvas>
        </LoadingOverlay>
      </div>
    </div>
  );
};

export default TopFiveAppsChart;