import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend);

export default function OrderPieChart({ completed, pending, cancelled, inProgress }) {
  const data = {
    labels: ["Completed", "Pending", "Cancelled", "In Progress"],
    datasets: [
      {
        data: [completed, pending, cancelled, inProgress],
        backgroundColor: ["#4CAF50", "#FFC107", "#FF5252", "#2196F3"],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allows CSS to control the height
    plugins: {
      legend: {
        position: 'bottom',     // Moves legend to bottom
        labels: {
            boxWidth: 12,       // Smaller legend icons
            padding: 15
        }
      },
    },
  };

  return (
    // This wrapper is essential for resizing
    <div className="pie-chart-container">
      <Pie data={data} options={options} />
    </div>
  );
}