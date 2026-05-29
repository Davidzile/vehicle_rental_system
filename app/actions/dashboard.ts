"use server";

import { prisma } from "@/lib/prisma";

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
