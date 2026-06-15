"use server";

import { prisma } from "@/lib/prisma";

export async function fetchReportSummaryAction() {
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

export async function exportReportAction(format: "csv" | "xlsx" = "csv"): Promise<
  | { success: true; fileName: string; mimeType: string; content: string }
  | { success: false; error: string }
> {
  try {
    const summary = await fetchReportSummaryAction();

    const rows = [
      ["Metric", "Value"],
      ["Total Assets", String(summary.totalAssets)],
      ["Active Rentals", String(summary.activeRentals)],
      ["Maintenance Queue", String(summary.maintenanceAssets)],
      ["Operator Utilization", `${summary.operatorUtilization}%`],
      ["Estimated Revenue", `$${summary.revenue.toLocaleString()}`],
    ];

    return {
      success: true,
      fileName: `fleet-report.${format}`,
      mimeType:
        format === "csv"
          ? "text/csv"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      content: rows.map((row) => row.join(",")).join("\n"),
    };
  } catch {
    return { success: false, error: "Export failed" };
  }
}
