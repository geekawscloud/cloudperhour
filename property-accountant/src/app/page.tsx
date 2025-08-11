import Link from "next/link";

export default function HomePage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Property Accountant</h1>
      <p className="text-gray-600">Track income, expenses, taxes, uploads, and portfolio P&L.</p>
      <div className="flex gap-4">
        <Link className="text-blue-600 underline" href="/dashboard">Go to Dashboard</Link>
        <Link className="text-blue-600 underline" href="/properties">Manage Properties</Link>
      </div>
    </div>
  );
}
