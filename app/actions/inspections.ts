"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

const CONDITION_SCORES: Record<string, number> = {
  GOOD: 100,
  FAIR: 70,
  POOR: 35,
  FAILED: 0,
};

function computeHealthScore(checklistData: Record<string, string>): number {
  const values = Object.values(checklistData)
    .map((c) => CONDITION_SCORES[c])
    .filter((v): v is number => v !== undefined);
  if (values.length === 0) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

export async function fetchInspectionsAction(filters?: {
  date?: string;
  search?: string;
  urgency?: "EMERGENCY" | "WARNING" | "NORMAL" | "ALL";
}) {
  const logs = await prisma.inspectionLog.findMany({
    include: {
      asset: { select: { id: true, name: true, category: true, location: true } },
      operator: { select: { id: true, name: true, badgeId: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  let filtered = logs;

  if (filters?.date) {
    const d = new Date(filters.date);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    filtered = filtered.filter((l) => l.createdAt >= d && l.createdAt < next);
  }

  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (l) =>
        l.asset.name.toLowerCase().includes(q) ||
        l.asset.category.toLowerCase().includes(q) ||
        l.operator.name.toLowerCase().includes(q) ||
        l.operator.badgeId.toLowerCase().includes(q),
    );
  }

  if (filters?.urgency && filters.urgency !== "ALL") {
    filtered = filtered.filter((l) => {
      const score = l.healthScore ?? 100;
      if (filters.urgency === "EMERGENCY") return l.status === "FAILED" || score < 40;
      if (filters.urgency === "WARNING") return l.status === "PASSED" && score >= 40 && score < 70;
      if (filters.urgency === "NORMAL") return l.status === "PASSED" && score >= 70;
      return true;
    });
  }

  return filtered;
}

export async function updateAssetTelemetryAction(
  assetId: string,
  data: { fuel?: number; hours?: number; health?: number; location?: string }
) {
  try {
    const updated = await prisma.asset.update({ where: { id: assetId }, data });
    return { success: true, asset: updated };
  } catch (error) {
    console.error("Error updating asset telemetry:", error);
    return { success: false, error: "Failed to update telemetry" };
  }
}

export async function saveInspectionAction(payload: {
  assetId: string;
  operatorId: number;
  fuel?: number;
  hours?: number;
  location?: string;
  checklistData?: Record<string, string>;
  damageNotes?: string;
  evidenceUrl?: string;
  maintenanceRequest?: {
    issueDescription: string;
    priority: string;
    estimatedCost?: number;
  };
}) {
  try {
    const healthScore = payload.checklistData
      ? computeHealthScore(payload.checklistData)
      : undefined;

    const hasFailure = payload.checklistData
      ? Object.values(payload.checklistData).includes("FAILED")
      : false;

    const status =
      healthScore !== undefined && (healthScore < 60 || hasFailure) ? "FAILED" : "PASSED";

    // Build asset update
    const assetUpdateData: Record<string, unknown> = {};
    if (typeof payload.fuel === "number") assetUpdateData.fuel = payload.fuel;
    if (typeof payload.hours === "number") assetUpdateData.hours = payload.hours;
    if (healthScore !== undefined) assetUpdateData.health = healthScore;
    if (payload.location) assetUpdateData.location = payload.location;

    // Merge inspection notes into specs
    const existingAsset = await prisma.asset.findUnique({ where: { id: payload.assetId } });
    const existingSpecs = (existingAsset?.specs as Record<string, unknown>) ?? {};
    assetUpdateData.specs = {
      ...existingSpecs,
      lastInspection: {
        checklistData: payload.checklistData ?? {},
        healthScore,
        status,
        damageNotes: payload.damageNotes,
        inspectedAt: new Date().toISOString(),
      },
    };

    const [inspection] = await prisma.$transaction(async (tx) => {
      const log = await tx.inspectionLog.create({
        data: {
          assetId: payload.assetId,
          operatorId: payload.operatorId,
          status,
          healthScore,
          checklistData: payload.checklistData as Prisma.InputJsonValue ?? Prisma.JsonNull,
          damageNotes: payload.damageNotes,
          evidenceUrl: payload.evidenceUrl,
          fuelReading: payload.fuel,
          hoursReading: payload.hours,
          locationReading: payload.location,
        },
      });

      await tx.asset.update({
        where: { id: payload.assetId },
        data: assetUpdateData as Prisma.AssetUpdateInput,
      });

      if (payload.maintenanceRequest) {
        await tx.maintenanceTask.create({
          data: {
            assetId: payload.assetId,
            operatorId: payload.operatorId,
            issueDescription: payload.maintenanceRequest.issueDescription,
            priority: payload.maintenanceRequest.priority,
            estimatedCost: payload.maintenanceRequest.estimatedCost ?? null,
          },
        });
      }

      return [log] as const;
    });

    return { success: true, inspection, status, healthScore };
  } catch (error) {
    console.error("Error saving inspection:", error);
    return { success: false, error: "Failed to save inspection" };
  }
}
