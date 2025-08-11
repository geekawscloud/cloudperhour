"use client";

import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

export type ChartDataShape = {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }>;
};

export type ChartOptionsShape = Record<string, unknown>;

export function BarChart(props: { data: ChartDataShape; options?: ChartOptionsShape }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Bar data={props.data as unknown as any} options={props.options as unknown as any} />;
}

export function LineChart(props: { data: ChartDataShape; options?: ChartOptionsShape }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Line data={props.data as unknown as any} options={props.options as unknown as any} />;
}