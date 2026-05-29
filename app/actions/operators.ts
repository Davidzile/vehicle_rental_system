"use server";

import { prisma } from "@/lib/prisma";

export async function fetchOperatorsAction() {
  return prisma.operator.findMany({
    include: {
      currentAsset: true,
    },
  });
}

export async function createOperatorAction(data: {
  name: string;
  badgeId: string;
  status?: string;
  currentAssetId?: string | null;
}) {
  try {
    const operator = await prisma.operator.create({
      data: {
        name: data.name,
        badgeId: data.badgeId,
        status: data.status ?? undefined,
        currentAssetId: data.currentAssetId ?? undefined,
      },
    });
    return { success: true, operator };
  } catch (error) {
    console.error("Error creating operator:", error);
    return { success: false, error: "Failed to create operator" };
  }
}

export async function assignAssetToOperatorAction(operatorId: number | string, assetId: string) {
  try {
    const opId = typeof operatorId === "string" ? parseInt(operatorId, 10) : operatorId;

    // Ensure asset isn't assigned to another operator (unique constraint)
    const results = await prisma.$transaction([
      prisma.operator.updateMany({ where: { currentAssetId: assetId }, data: { currentAssetId: null } }),
      prisma.operator.update({ where: { id: opId }, data: { currentAssetId: assetId } }),
    ]);

    const updated = await prisma.operator.findUnique({ where: { id: opId }, include: { currentAsset: true } });
    return { success: true, operator: updated };
  } catch (error) {
    console.error("Error assigning asset to operator:", error);
    return { success: false, error: "Failed to assign asset" };
  }
}

export async function updateOperatorAction(id: number | string, data: { name?: string; status?: string; currentAssetId?: string | null }) {
  try {
    const opId = typeof id === "string" ? parseInt(id, 10) : id;
    const updated = await prisma.operator.update({ where: { id: opId }, data });
    return { success: true, operator: updated };
  } catch (error) {
    console.error("Error updating operator:", error);
    return { success: false, error: "Failed to update operator" };
  }
}
