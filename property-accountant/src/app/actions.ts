"use server";

import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import prisma from "@/lib/prisma";
import { DocumentType, TransactionKind } from "@/generated/prisma";

export async function ensureDefaultPortfolio(): Promise<string> {
  const existing = await prisma.portfolio.findFirst();
  if (existing) return existing.id;
  const created = await prisma.portfolio.create({ data: { name: "Main" } });
  return created.id;
}

export async function createProperty(formData: FormData): Promise<void> {
  const portfolioId = (formData.get("portfolioId") as string) || (await ensureDefaultPortfolio());
  const name = (formData.get("name") as string)?.trim();
  if (!name) return;
  const address = (formData.get("address") as string) || null;
  const type = (formData.get("type") as string) || null;
  const acquisitionDateStr = (formData.get("acquisitionDate") as string) || null;
  const acquisitionPriceStr = (formData.get("acquisitionPrice") as string) || null;

  await prisma.property.create({
    data: {
      name,
      address,
      type,
      portfolioId,
      acquisitionDate: acquisitionDateStr ? new Date(acquisitionDateStr) : null,
      acquisitionPrice: acquisitionPriceStr ? Number(acquisitionPriceStr) : null,
    },
  });
  revalidatePath("/properties");
  revalidatePath("/dashboard");
}

export async function addTransaction(formData: FormData): Promise<void> {
  const propertyId = formData.get("propertyId") as string;
  if (!propertyId) return;
  const dateStr = formData.get("date") as string;
  const amountStr = formData.get("amount") as string;
  const kindStr = formData.get("kind") as string;
  const category = (formData.get("category") as string) || "General";
  const note = (formData.get("note") as string) || null;
  const date = dateStr ? new Date(dateStr) : new Date();
  const amount = Number(amountStr);
  const kind = (kindStr?.toUpperCase() === "INCOME" ? "INCOME" : "EXPENSE") as TransactionKind;

  if (!Number.isFinite(amount)) return;

  await prisma.transaction.create({
    data: { propertyId, date, amount, kind, category, note },
  });
  revalidatePath(`/properties/${propertyId}`);
  revalidatePath("/dashboard");
}

export async function addTaxRecord(formData: FormData): Promise<void> {
  const propertyId = formData.get("propertyId") as string;
  const yearStr = formData.get("year") as string;
  const taxableIncomeStr = (formData.get("taxableIncome") as string) || "";
  const taxesPaidStr = (formData.get("taxesPaid") as string) || "";
  const depreciationClaimedStr = (formData.get("depreciationClaimed") as string) || "";
  const notes = (formData.get("notes") as string) || null;

  const year = Number(yearStr);
  if (!Number.isInteger(year)) return;

  await prisma.taxRecord.upsert({
    where: { propertyId_year: { propertyId, year } },
    create: {
      propertyId,
      year,
      taxableIncome: taxableIncomeStr ? Number(taxableIncomeStr) : null,
      taxesPaid: taxesPaidStr ? Number(taxesPaidStr) : null,
      depreciationClaimed: depreciationClaimedStr ? Number(depreciationClaimedStr) : null,
      notes,
    },
    update: {
      taxableIncome: taxableIncomeStr ? Number(taxableIncomeStr) : null,
      taxesPaid: taxesPaidStr ? Number(taxesPaidStr) : null,
      depreciationClaimed: depreciationClaimedStr ? Number(depreciationClaimedStr) : null,
      notes,
    },
  });
  revalidatePath(`/properties/${propertyId}`);
  revalidatePath("/dashboard");
}

export async function uploadPropertyDocument(formData: FormData): Promise<void> {
  const propertyId = formData.get("propertyId") as string;
  const typeStr = (formData.get("type") as string) || "OTHER";
  const yearStr = (formData.get("year") as string) || "";
  const file = formData.get("file") as unknown as File | null;
  if (!propertyId || !file) return;

  const year = yearStr ? Number(yearStr) : null;
  const docType = (typeStr?.toUpperCase() as keyof typeof DocumentType) in DocumentType ? (typeStr.toUpperCase() as DocumentType) : DocumentType.OTHER;

  const uploadsRoot = path.join(process.cwd(), "public", "uploads", propertyId);
  await mkdir(uploadsRoot, { recursive: true });
  const originalName = file.name || "document";
  const fileName = `${randomUUID()}-${originalName}`;
  const filePath = path.join(uploadsRoot, fileName);
  const arrayBuffer = await file.arrayBuffer();
  await writeFile(filePath, Buffer.from(arrayBuffer));

  await prisma.document.create({
    data: {
      propertyId,
      type: docType,
      year: year ?? undefined,
      fileName,
      filePath: `/uploads/${propertyId}/${fileName}`,
    },
  });

  revalidatePath(`/properties/${propertyId}`);
}