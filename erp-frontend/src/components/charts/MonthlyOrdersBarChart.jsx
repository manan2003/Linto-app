import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// 1. REGISTER COMPONENTS (Crucial for Chart.js v3/v4)
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function MonthlyOrdersBarChart({ monthly }) {
  // 2. SAFETY CHECK: Ensure data exists, otherwise fallback to empty array
  const chartData = monthly && monthly.length > 0 ? monthly : new Array(12).fill(0);

  const data = {
    // Labels for all 12 months
    labels: [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ],
    datasets: [
      {
        label: "Orders",
        data: chartData,
        backgroundColor: "#4A90E2", // Nice Blue
        hoverBackgroundColor: "#357ABD", // Darker blue on hover
        borderRadius: 4, // Rounded corners on top of bars
        maxBarThickness: 40, // Prevents bars from looking too fat on desktop
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // ALLOWS CHART TO FILL CONTAINER HEIGHT
    plugins: {
      legend: {
        display: false, // Hides the "Orders" box at top (optional)
      },
      tooltip: {
        backgroundColor: "#1e293b",
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          display: false, // Hides vertical grid lines for cleaner look
        },
        ticks: {
          font: { size: 11 },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "#f1f5f9", // Very light horizontal lines
          borderDash: [5, 5], // Dashed lines
        },
        ticks: {
          stepSize: 1, // Ensures you don't get decimals like "1.5 orders"
        },
      },
    },
  };

  // 3. CONTAINER WRAPPER
  // We wrap it in a div with height: 100% so it fills the parent .chart-card
  return (
<div style={{ height: "300px", width: "100%" }}>
      <Bar data={data} options={options} />
    </div>
  );
}