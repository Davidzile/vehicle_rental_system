"use server";

import { prisma } from "@/lib/prisma";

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

export async function fetchBookingsAction() {
  return prisma.booking.findMany({
    orderBy: { startDate: "desc" },
    include: {
      asset: true,
      user: true,
    },
  });
}

export async function fetchOperatorsAction() {
  return prisma.operator.findMany({
    include: {
      currentAsset: true,
    },
  });
}

export async function fetchDashboardSummaryAction() {
  const [totalAssets, activeRentals, maintenanceAssets, operatorUtilization, revenueResult] =
    await Promise.all([
      prisma.asset.count(),
      prisma.booking.count({
        where: {
          status: { in: ["CONFIRMED", "ACTIVE", "PENDING"] },
        },
      }),
      prisma.asset.count({
        where: { status: "Maintenance" },
      }),
      prisma.operator.count({
        where: { currentAssetId: { not: null } },
      }),
      prisma.booking.aggregate({ _sum: { totalPrice: true } }),
    ]);

  return {
    totalAssets,
    activeRentals,
    maintenanceAssets,
    operatorUtilization,
    revenue: revenueResult._sum.totalPrice ?? 0,
  };
}
