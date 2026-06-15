"use server";

import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import { AssetStatus, Prisma } from "@prisma/client";

export type AssetFilters = {
  branchId?: number;
  category?: string;
  priceRange?: string; // "budget" | "medium" | "heavy"
  startDate?: Date;
  endDate?: Date;
};

export async function fetchAssetsAction(filters?: AssetFilters) {
  const where: Prisma.AssetWhereInput = {};

  if (filters?.branchId) {
    where.branchId = filters.branchId;
  }

  if (filters?.category && filters.category !== "all") {
    where.category = filters.category;
  }

  if (filters?.priceRange && filters.priceRange !== "all") {
    const ranges: Record<string, { gte?: number; lte?: number }> = {
      budget: { gte: 500, lte: 1500 },
      medium: { gte: 1500, lte: 3500 },
      heavy: { gte: 3500 },
    };
    const range = ranges[filters.priceRange];
    if (range) where.priceDay = range;
  }

  // Exclude assets that have a conflicting confirmed/pending booking
  if (filters?.startDate && filters?.endDate) {
    where.bookings = {
      none: {
        status: { in: ["CONFIRMED", "PENDING"] },
        AND: [
          { startDate: { lte: filters.endDate } },
          { endDate: { gte: filters.startDate } },
        ],
      },
    };
  }

  return prisma.asset.findMany({
    where,
    include: { branch: true, operator: true },
    orderBy: { lastUpdated: "desc" },
  });
}

export async function fetchAssetByIdAction(id: string) {
  return prisma.asset.findUnique({
    where: { id },
    include: { branch: true, operator: true },
  });
}

export async function createAssetAction(data: {
  id?: string;
  name: string;
  category: string;
  location: string;
  priceDay: number;
  specs: unknown;
  status?: string;
  branchId?: number;
}) {
  const id = data.id ?? randomUUID();
  try {
    const asset = await prisma.asset.create({
      data: {
        id,
        name: data.name,
        category: data.category,
        location: data.location,
        priceDay: data.priceDay,
        specs: data.specs as Prisma.InputJsonValue,
        status: data.status ? (data.status as AssetStatus) : undefined,
        branchId: data.branchId ?? null,
      },
    });
    return { success: true, asset };
  } catch (error) {
    console.error("Error creating asset:", error);
    return { success: false, error: "Failed to create asset" };
  }
}

export async function setMaintenanceDatesAction(
  assetId: string,
  dates: { lastMaintenance: string; nextMaintenance?: string | null }
) {
  try {
    const existing = await prisma.asset.findUnique({ where: { id: assetId } });
    const existingSpecs = (existing?.specs as Record<string, unknown>) ?? {};
    const newSpecs: Record<string, unknown> = {
      ...existingSpecs,
      lastMaintenance: dates.lastMaintenance,
    };
    if (dates.nextMaintenance) {
      newSpecs.nextMaintenance = dates.nextMaintenance;
    } else {
      delete newSpecs.nextMaintenance;
    }
    const asset = await prisma.asset.update({
      where: { id: assetId },
      data: { specs: newSpecs as Prisma.InputJsonValue },
    });
    return { success: true, asset };
  } catch (error) {
    console.error("Error setting maintenance dates:", error);
    return { success: false, error: "Failed to set maintenance dates" };
  }
}

export async function deleteAssetAction(assetId: string) {
  try {
    await prisma.asset.delete({ where: { id: assetId } });
    return { success: true };
  } catch (error) {
    console.error("Error deleting asset:", error);
    return { success: false, error: "Failed to delete asset" };
  }
}

export async function updateAssetAction(
  id: string,
  data: {
    fuel?: number;
    hours?: number;
    health?: number;
    location?: string;
    priceDay?: number;
    name?: string;
    specs?: unknown;
    status?: string;
    branchId?: number;
  }
) {
  try {
    const asset = await prisma.asset.update({
      where: { id },
      data: {
        fuel: data.fuel,
        hours: data.hours,
        health: data.health,
        location: data.location,
        priceDay: data.priceDay,
        name: data.name,
        specs: data.specs as Prisma.InputJsonValue | undefined,
        status: data.status ? (data.status as AssetStatus) : undefined,
        branchId: data.branchId ?? undefined,
      },
    });
    return { success: true, asset };
  } catch (error) {
    console.error("Error updating asset:", error);
    return { success: false, error: "Failed to update asset" };
  }
}
