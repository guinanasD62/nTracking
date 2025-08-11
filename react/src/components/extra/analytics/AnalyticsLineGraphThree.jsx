import { useEffect, useState } from "react";
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
  Filler,
} from "chart.js";
 
Chart.register(
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
  Filler
);
 
const LineChartThree = () => {
  const [chartData, setChartData] = useState({
    labels: ["Mon", "Tues", "Wed", "Thur", "Fri"],
    datasets: [
      {
        label: "Analytics",
        data: [90, 160, 100, 200, 120, 190, ],
        borderColor: "#4CAF50",
        backgroundColor: "rgba(76, 175, 80, 0.2)",
        tension: 0.4, // Smooth curve
        pointBackgroundColor: "#ffffff", // Point color
        pointBorderColor: "#4CAF50", // Point border color
        pointHoverRadius: 7, // Larger point on hover
        pointRadius: 5, // Regular point size
        fill: true, // Enable gradient fill
      },
    ],
  });
 
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          color: "#333",
          font: {
            size: 14,
            family: "'Open Sans', sans-serif",
          },
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "#4CAF50",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(200, 200, 200, 0.2)",
          borderDash: [5, 5],
        },
        ticks: {
          color: "#555",
          font: {
            size: 12,
            family: "'Roboto', sans-serif",
          },
        },
      },
      y: {
        grid: {
          color: "rgba(200, 200, 200, 0.2)",
          borderDash: [5, 5],
        },
        ticks: {
          beginAtZero: true,
          color: "#555",
          font: {
            size: 12,
            family: "'Roboto', sans-serif",
          },
        },
      },
    },
  };
 
  useEffect(() => {
    try {
      if (Chart.getChart("line-chart-three")) {
        Chart.getChart("line-chart-three").destroy();
      }
 
      new Chart("line-chart-three", {
        type: "line",
        data: chartData,
        options: options,
      });
    } catch (error) {
      console.error("Error initializing line chart:", error);
    }
  }, [chartData]);
 
  return (
    <div className="bg-white rounded-lg border shadow-lg p-6">
      <canvas id="line-chart-three" style={{ height: "400px" }}></canvas>
    </div>
  );
};
 
export default LineChartThree;