import Link from "next/link";
import prisma from "@/lib/prisma";
import { createProperty, ensureDefaultPortfolio } from "@/app/actions";

export default async function PropertiesPage() {
  await ensureDefaultPortfolio();
  const properties = await prisma.property.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Properties</h1>

      <form action={createProperty} className="grid gap-2 max-w-xl rounded border p-4">
        <div className="font-medium">Add Property</div>
        <div className="grid gap-1">
          <label>Name</label>
          <input name="name" required className="border rounded px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label>Address</label>
          <input name="address" className="border rounded px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label>Type</label>
          <input name="type" className="border rounded px-3 py-2" placeholder="Single Family, Condo, ..." />
        </div>
        <div className="grid gap-1">
          <label>Acquisition Date</label>
          <input type="date" name="acquisitionDate" className="border rounded px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label>Acquisition Price</label>
          <input type="number" step="0.01" name="acquisitionPrice" className="border rounded px-3 py-2" />
        </div>
        <button className="bg-blue-600 text-white rounded px-4 py-2 mt-2 w-fit">Create</button>
      </form>

      <div className="grid gap-3">
        {properties.map((p) => (
          <Link key={p.id} href={`/properties/${p.id}`} className="border rounded p-4 hover:bg-gray-50">
            <div className="font-medium">{p.name}</div>
            <div className="text-sm text-gray-600">{p.address || "No address"}</div>
          </Link>
        ))}
        {properties.length === 0 && <div className="text-gray-600">No properties yet.</div>}
      </div>
    </div>
  );
}