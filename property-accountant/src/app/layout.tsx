import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Property Accountant",
  description: "Track property income, expenses, taxes, and documents",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-10">
          <nav className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-6">
            <Link className="font-semibold" href="/dashboard">Dashboard</Link>
            <Link href="/properties">Properties</Link>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
