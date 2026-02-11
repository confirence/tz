import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { Metric } from "../data/metrics";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function fmtTooltip(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function MetricChart({ metric }: { metric: Metric }) {
  const data = {
    labels: metric.series.map((_, i) => DAYS[i] ?? `D${i + 1}`),
    datasets: [
      {
        data: metric.series,
        borderColor: "#16a34a",
        backgroundColor: "rgba(22, 163, 74, 0.06)",
        pointBackgroundColor: "#16a34a",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        borderWidth: 2.5,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1f2937",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 10,
        cornerRadius: 6,
        displayColors: false,
        callbacks: {
          label: (ctx: { parsed: { y: number | null } }) =>
            fmtTooltip(ctx.parsed.y ?? 0),
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#9ca3af", font: { size: 12 } },
        border: { display: false },
      },
      y: {
        grid: { color: "#f3f4f6" },
        ticks: {
          color: "#9ca3af",
          font: { size: 11 },
          callback: (v: string | number) => {
            const n = typeof v === "string" ? parseFloat(v) : v;
            if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
            if (n >= 1_000) return (n / 1_000).toFixed(0) + "k";
            return n.toString();
          },
        },
        border: { display: false },
      },
    },
    interaction: { intersect: false, mode: "index" as const },
  };

  return (
    <div className="h-[220px] w-full">
      <Line data={data} options={options} />
    </div>
  );
}
