"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, BarChart3, Folder, ShieldCheck } from "lucide-react";
import {
  exportReportAction,
  fetchReportSummaryAction,
} from "@/app/actions/reports";

type ReportSummary = {
  totalAssets: number;
  activeRentals: number;
  maintenanceAssets: number;
  operatorUtilization: number;
  revenue: number;
};

export default function ReportsPage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string>("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchReportSummaryAction();
        setSummary(result);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleExport = async () => {
    setExporting(true);
    setExportStatus("");

    try {
      const result = await exportReportAction();
      if (!result.success) {
        throw new Error(result.error ?? "Export failed");
      }

      const blob = new Blob([result.content], { type: result.mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.fileName;
      anchor.click();
      URL.revokeObjectURL(url);

      setExportStatus(`Downloaded ${result.fileName}`);
    } catch (error) {
      console.error(error);
      setExportStatus("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8 p-6 md:p-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
            Reports & Insights
          </h1>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 mt-2">
            Data-driven summaries pulled directly from your fleet database.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Button
            onClick={handleExport}
            disabled={exporting}
            className="bg-orange-600 hover:bg-orange-700 text-white uppercase tracking-widest text-xs font-black"
          >
            {exporting ? "Exporting..." : "Export report"}
          </Button>
          {exportStatus ? (
            <p className="text-xs text-slate-500">{exportStatus}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Assets"
          value={loading ? "..." : (summary?.totalAssets ?? 0)}
          icon={<BarChart3 size={20} />}
          description="Published in active inventory"
        />
        <MetricCard
          title="Active Rentals"
          value={loading ? "..." : (summary?.activeRentals ?? 0)}
          icon={<Folder size={20} />}
          description="Current rental requests"
        />
        <MetricCard
          title="Maintenance Queue"
          value={loading ? "..." : (summary?.maintenanceAssets ?? 0)}
          icon={<ShieldCheck size={20} />}
          description="Assets needing attention"
        />
        <MetricCard
          title="Estimated Revenue"
          value={
            loading
              ? "..."
              : `$${Number(summary?.revenue ?? 0).toLocaleString()}`
          }
          icon={<ArrowUpRight size={20} />}
          description="Total booking income"
        />
      </div>

      <Card className="bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Monthly Summary
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                A quick view of fleet demand, utilization, and earnings.
              </p>
            </div>
            <Badge className="bg-orange-100 text-orange-700 font-black uppercase tracking-widest text-[10px] px-3 py-2">
              {loading ? "Refreshing" : "Live"}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ReportTile
              label="Assets in Service"
              value={loading ? "..." : (summary?.totalAssets ?? 0)}
            />
            <ReportTile
              label="Booked Units"
              value={loading ? "..." : (summary?.activeRentals ?? 0)}
            />
            <ReportTile
              label="Daily Revenue"
              value={
                loading
                  ? "..."
                  : `$${Number((summary?.revenue ?? 0) / 30).toLocaleString()}`
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, icon, description }: any) {
  return (
    <Card className="border-none shadow-sm p-6 rounded-3xl bg-white dark:bg-slate-950">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-400">
            {title}
          </p>
          <p className="text-3xl font-black mt-4">{value}</p>
        </div>
        <div className="h-12 w-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
        {description}
      </p>
    </Card>
  );
}

function ReportTile({ label, value }: any) {
  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-400">
        {label}
      </p>
      <p className="text-3xl font-black mt-4">{value}</p>
    </div>
  );
}
