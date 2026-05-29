"use server";

import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";

export async function fetchAssetsAction() {
  return prisma.asset.findMany({
    orderBy: { lastUpdated: "desc" },
  });
}

export async function fetchAssetByIdAction(id: string) {
  return prisma.asset.findUnique({
    where: { id },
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
        specs: data.specs as Prisma.JsonValue,
        status: data.status ?? undefined,
      },
    });
    return { success: true, asset };
  } catch (error) {
    console.error("Error creating asset:", error);
    return { success: false, error: "Failed to create asset" };
  }
}

export async function updateAssetAction(id: string, data: { fuel?: number; hours?: number; health?: number; location?: string; priceDay?: number; name?: string; specs?: unknown; status?: string }) {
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
        specs: data.specs as Prisma.JsonValue | undefined,
        status: data.status ?? undefined,
      },
    });
    return { success: true, asset };
  } catch (error) {
    console.error("Error updating asset:", error);
    return { success: false, error: "Failed to update asset" };
  }
}
