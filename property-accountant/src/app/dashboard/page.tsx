import prisma from "@/lib/prisma";
import { BarChart, LineChart } from "./Charts";

async function getDashboardData() {
  const properties = await prisma.property.findMany({
    include: {
      transactions: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const perProperty = properties.map((p) => {
    const income = p.transactions.filter((t) => t.kind === "INCOME").reduce((s, t) => s + t.amount, 0);
    const expenses = p.transactions.filter((t) => t.kind === "EXPENSE").reduce((s, t) => s + t.amount, 0);
    const net = income - expenses;
    return { id: p.id, name: p.name, income, expenses, net };
  });

  const portfolio = perProperty.reduce(
    (acc, p) => {
      acc.income += p.income;
      acc.expenses += p.expenses;
      acc.net += p.net;
      return acc;
    },
    { income: 0, expenses: 0, net: 0 }
  );

  // Monthly cashflow (last 12 months)
  const now = new Date();
  const months = Array.from({ length: 12 }).map((_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - idx), 1);
    return { key: `${d.getFullYear()}-${d.getMonth() + 1}`.padStart(7, "0"), label: d.toLocaleString("default", { month: "short" }) + " " + d.getFullYear() };
  });

  const txns = await prisma.transaction.findMany();
  const monthly = months.map((m) => {
    const byMonth = txns.filter((t) => `${t.date.getFullYear()}-${t.date.getMonth() + 1}`.padStart(7, "0") === m.key);
    const income = byMonth.filter((t) => t.kind === "INCOME").reduce((s, t) => s + t.amount, 0);
    const expenses = byMonth.filter((t) => t.kind === "EXPENSE").reduce((s, t) => s + t.amount, 0);
    return { label: m.label, income, expenses, net: income - expenses };
  });

  return { perProperty, portfolio, monthly };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  const barData = {
    labels: data.perProperty.map((p) => p.name),
    datasets: [
      { label: "Income", data: data.perProperty.map((p) => p.income), backgroundColor: "#22c55e" },
      { label: "Expenses", data: data.perProperty.map((p) => p.expenses), backgroundColor: "#ef4444" },
      { label: "Net", data: data.perProperty.map((p) => p.net), backgroundColor: "#3b82f6" },
    ],
  };

  const lineData = {
    labels: data.monthly.map((m) => m.label),
    datasets: [
      { label: "Net Cashflow", data: data.monthly.map((m) => m.net), borderColor: "#3b82f6", backgroundColor: "#93c5fd66" },
    ],
  };

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-2xl font-semibold mb-2">Dashboard</h1>
        <p className="text-gray-600">Portfolio position and cashflow</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="rounded border p-4">
          <div className="text-gray-500">Total Income</div>
          <div className="text-2xl font-semibold">${data.portfolio.income.toFixed(2)}</div>
        </div>
        <div className="rounded border p-4">
          <div className="text-gray-500">Total Expenses</div>
          <div className="text-2xl font-semibold">${data.portfolio.expenses.toFixed(2)}</div>
        </div>
        <div className="rounded border p-4">
          <div className="text-gray-500">Net</div>
          <div className="text-2xl font-semibold">${data.portfolio.net.toFixed(2)}</div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded border p-4">
          <h2 className="font-medium mb-3">P&L by Property</h2>
          <BarChart data={barData} options={{ responsive: true, plugins: { legend: { position: "bottom" } } }} />
        </div>
        <div className="rounded border p-4">
          <h2 className="font-medium mb-3">Monthly Cashflow</h2>
          <LineChart data={lineData} options={{ responsive: true, plugins: { legend: { position: "bottom" } } }} />
        </div>
      </div>
    </div>
  );
}