import prisma from "@/lib/prisma";
import { addTaxRecord, addTransaction, uploadPropertyDocument } from "@/app/actions";
import Link from "next/link";

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      transactions: { orderBy: { date: "desc" } },
      documents: { orderBy: { uploadedAt: "desc" } },
      taxRecords: { orderBy: { year: "desc" } },
    },
  });

  if (!property) {
    return <div>Property not found</div>;
  }

  const income = property.transactions.filter((t) => t.kind === "INCOME").reduce((s, t) => s + t.amount, 0);
  const expenses = property.transactions.filter((t) => t.kind === "EXPENSE").reduce((s, t) => s + t.amount, 0);
  const net = income - expenses;

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{property.name}</h1>
          <div className="text-gray-600">{property.address || "No address"}</div>
        </div>
        <Link href="/properties" className="text-blue-600 underline">Back</Link>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="rounded border p-4"><div className="text-gray-500">Income</div><div className="text-xl font-semibold">${income.toFixed(2)}</div></div>
        <div className="rounded border p-4"><div className="text-gray-500">Expenses</div><div className="text-xl font-semibold">${expenses.toFixed(2)}</div></div>
        <div className="rounded border p-4"><div className="text-gray-500">Net</div><div className="text-xl font-semibold">${net.toFixed(2)}</div></div>
      </div>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="grid gap-3">
          <h2 className="font-medium">Transactions</h2>
          <form action={addTransaction} className="grid gap-2 rounded border p-4">
            <input type="hidden" name="propertyId" value={property.id} />
            <div className="grid gap-1">
              <label>Date</label>
              <input type="date" name="date" className="border rounded px-3 py-2" />
            </div>
            <div className="grid gap-1">
              <label>Amount</label>
              <input type="number" step="0.01" name="amount" required className="border rounded px-3 py-2" />
            </div>
            <div className="grid gap-1">
              <label>Kind</label>
              <select name="kind" className="border rounded px-3 py-2">
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </div>
            <div className="grid gap-1">
              <label>Category</label>
              <input name="category" className="border rounded px-3 py-2" placeholder="Rent, Maintenance, Insurance..." />
            </div>
            <div className="grid gap-1">
              <label>Note</label>
              <input name="note" className="border rounded px-3 py-2" />
            </div>
            <button className="bg-blue-600 text-white rounded px-4 py-2 w-fit">Add</button>
          </form>

          <div className="rounded border">
            <div className="p-3 border-b font-medium">Recent Transactions</div>
            <div className="divide-y">
              {property.transactions.map((t) => (
                <div key={t.id} className="p-3 flex justify-between text-sm">
                  <div>
                    <div className="font-medium">{t.category}</div>
                    <div className="text-gray-500">{t.date.toDateString()}</div>
                  </div>
                  <div className={t.kind === "INCOME" ? "text-green-600" : "text-red-600"}>
                    {t.kind === "INCOME" ? "+" : "-"}${Math.abs(t.amount).toFixed(2)}
                  </div>
                </div>
              ))}
              {property.transactions.length === 0 && <div className="p-3 text-gray-500">No transactions</div>}
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="grid gap-3">
            <h2 className="font-medium">Documents</h2>
            <form action={uploadPropertyDocument} className="grid gap-2 rounded border p-4" encType="multipart/form-data">
              <input type="hidden" name="propertyId" value={property.id} />
              <div className="grid gap-1">
                <label>Type</label>
                <select name="type" className="border rounded px-3 py-2">
                  <option value="DEPRECIATION_REPORT">Depreciation Report</option>
                  <option value="INCOME_STATEMENT">Income Statement</option>
                  <option value="EXPENSE_STATEMENT">Expense Statement</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="grid gap-1">
                <label>Year</label>
                <input type="number" name="year" className="border rounded px-3 py-2" />
              </div>
              <div className="grid gap-1">
                <label>File</label>
                <input type="file" name="file" required className="border rounded px-3 py-2" />
              </div>
              <button className="bg-blue-600 text-white rounded px-4 py-2 w-fit">Upload</button>
            </form>

            <div className="rounded border">
              <div className="p-3 border-b font-medium">Recent Uploads</div>
              <div className="divide-y">
                {property.documents.map((d) => (
                  <div key={d.id} className="p-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium">{d.type}</div>
                      <div className="text-gray-500">{d.year ?? "-"}</div>
                    </div>
                    <a href={d.filePath} target="_blank" className="text-blue-600 underline">Download</a>
                  </div>
                ))}
                {property.documents.length === 0 && <div className="p-3 text-gray-500">No documents</div>}
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            <h2 className="font-medium">Tax Records</h2>
            <form action={addTaxRecord} className="grid gap-2 rounded border p-4">
              <input type="hidden" name="propertyId" value={property.id} />
              <div className="grid gap-1">
                <label>Year</label>
                <input type="number" name="year" required className="border rounded px-3 py-2" />
              </div>
              <div className="grid gap-1">
                <label>Taxable Income</label>
                <input type="number" step="0.01" name="taxableIncome" className="border rounded px-3 py-2" />
              </div>
              <div className="grid gap-1">
                <label>Taxes Paid</label>
                <input type="number" step="0.01" name="taxesPaid" className="border rounded px-3 py-2" />
              </div>
              <div className="grid gap-1">
                <label>Depreciation Claimed</label>
                <input type="number" step="0.01" name="depreciationClaimed" className="border rounded px-3 py-2" />
              </div>
              <div className="grid gap-1">
                <label>Notes</label>
                <input name="notes" className="border rounded px-3 py-2" />
              </div>
              <button className="bg-blue-600 text-white rounded px-4 py-2 w-fit">Save</button>
            </form>

            <div className="rounded border">
              <div className="p-3 border-b font-medium">History</div>
              <div className="divide-y">
                {property.taxRecords.map((r) => (
                  <div key={r.id} className="p-3 text-sm flex items-center justify-between">
                    <div className="font-medium">{r.year}</div>
                    <div className="text-gray-500">Taxable: ${r.taxableIncome?.toFixed(2) ?? "-"} | Taxes Paid: ${r.taxesPaid?.toFixed(2) ?? "-"}</div>
                  </div>
                ))}
                {property.taxRecords.length === 0 && <div className="p-3 text-gray-500">No records</div>}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}