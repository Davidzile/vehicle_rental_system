"use server";

import { prisma } from "@/lib/prisma";

export async function updateAssetTelemetryAction(
  assetId: string,
  data: {
    fuel?: number;
    hours?: number;
    health?: number;
    location?: string;
  }
) {
  try {
    const updated = await prisma.asset.update({
      where: { id: assetId },
      data,
    });
    return { success: true, asset: updated };
  } catch (error) {
    console.error("Error updating asset telemetry:", error);
    return { success: false, error: "Failed to update telemetry" };
  }
}

export async function completeInspectionAction(
  assetId: string,
  inspectionData: {
    fuel: number;
    hours: number;
    damageAssessment?: number;
    overtimeHours?: number;
  }
) {
  try {
    const updated = await prisma.asset.update({
      where: { id: assetId },
      data: {
        fuel: inspectionData.fuel,
        hours: inspectionData.hours,
      },
    });
    return { success: true, asset: updated };
  } catch (error) {
    console.error("Error completing inspection:", error);
    return { success: false, error: "Failed to complete inspection" };
  }
}

export async function saveInspectionAction(payload: {
  assetId: string;
  operatorId: number;
  fuel?: number;
  hours?: number;
  health?: number;
  damageAssessment?: number;
  overtimeHours?: number;
}) {
  try {
    const inspectionCreate = prisma.inspectionLog.create({
      data: {
        assetId: payload.assetId,
        operatorId: payload.operatorId,
      },
    });

    const assetUpdateData: Record<string, unknown> = {};
    if (typeof payload.fuel === "number") assetUpdateData.fuel = payload.fuel;
    if (typeof payload.hours === "number") assetUpdateData.hours = payload.hours;
    if (typeof payload.health === "number") assetUpdateData.health = payload.health;

    const assetUpdate = Object.keys(assetUpdateData).length
      ? prisma.asset.update({ where: { id: payload.assetId }, data: assetUpdateData })
      : null;

    const results = await prisma.$transaction([inspectionCreate].concat(assetUpdate ? [assetUpdate] : []));

    return { success: true, inspection: results[0], asset: results[1] ?? null };
  } catch (error) {
    console.error("Error saving inspection:", error);
    return { success: false, error: "Failed to save inspection" };
  }
}
