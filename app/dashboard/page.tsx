"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/CountUp";
import { motion } from "framer-motion";
import { RentalsChart } from "@/components/RentalsChart";
import { RevenueMixChart } from "@/components/RevenuePie";
import { fetchDashboardSummaryAction } from "@/app/actions/dashboard";

export default function FleetDashboard() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchDashboardSummaryAction();
        setSummary(result ?? null);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const stats = summary ?? {
    totalAssets: 0,
    activeRentals: 0,
    maintenanceAssets: 0,
    operatorUtilization: 0,
    revenue: 0,
  };

  return (
    <div className="space-y-8">
      {/* --- KPI STATS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Rentals"
          value={loading ? "..." : stats.activeRentals}
          sub="Active bookings"
          trend="+12% vs LY"
        />
        <StatsCard
          title="Maintenance"
          value={loading ? "..." : stats.maintenanceAssets}
          sub="Assets in service"
          color="text-red-600"
        />
        <StatsCard
          title="Revenue (MTD)"
          value={loading ? "..." : `$${Number(stats.revenue).toLocaleString()}`}
          sub="Industrial Leading"
          color="text-green-600"
        />
        <StatsCard
          title="Operator Utilization"
          value={loading ? "..." : `${stats.operatorUtilization}%`}
          sub="Assets assigned"
          trend="High Demand"
        />
      </div>
      {/* CHARTS*/}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <RentalsChart /> {/* Chaart1 2 columns */}
        <RevenueMixChart /> {/* RevenuePie 1 column */}
      </div>

      {/* --- MAINTENANCE TABLE --- */}
      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b px-6 py-4 flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="text-orange-600" size={20} />
            Urgent Maintenance Tasks
          </CardTitle>
          <Button
            variant="link"
            className="text-xs font-bold uppercase text-orange-600"
          >
            View All
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase">
                  Machine ID
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase">
                  Category
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase">
                  Issue Description
                </TableHead>
                <TableHead className="font-bold text-[10px] uppercase">
                  Priority
                </TableHead>
                <TableHead className="text-right font-bold text-[10px] uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <MaintenanceRow
                id="CAT-980K-042"
                cat="Construction"
                issue="Hydraulic pressure drop"
                priority="High"
              />
              <MaintenanceRow
                id="JD-8RX-991"
                cat="Agriculture"
                issue="Engine sensor calibration"
                priority="Medium"
              />
              <MaintenanceRow
                id="KW-T880-109"
                cat="Logistics"
                issue="Brake lining wear"
                priority="Critical"
              />
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatsGrid() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: false, amount: 0.4 }}
      transition={{ duration: 1, ease: "easeInOut" }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
    >
      <StatsCard
        title="Active Rentals"
        value={142}
        sub="Truck: 45 | Agri: 38"
        trend="+12% vs LY"
      />
      <StatsCard
        title="Maintenance"
        value={18}
        sub="7 Critical Tasks"
        color="text-red-600"
      />
      <StatsCard
        title="Revenue (MTD)"
        value="$428.5k"
        sub="Industrial Leading"
        color="text-orange-600"
      />
      <StatsCard title="Operators" value="94%" sub="5 Standby" />
    </motion.div>
  );
}

function StatsCard({
  title,
  value,
  sub,
  trend,
  color = "text-slate-900",
}: any) {
  return (
    <motion.div>
      <Card className="border-none shadow-sm hover:shadow-md transition-shadow cursor-default bg-white dark:bg-slate-900">
        <CardContent className="p-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
            {title}
          </p>
          <h3 className={cn("text-3xl font-black font-mono", color)}>
            <CountUp value={value} />
          </h3>

          <div className="flex items-center justify-between mt-4">
            <p className="text-[10px] text-slate-500 font-medium">{sub}</p>
            {trend && (
              <span className="text-[10px] font-bold text-orange-600">
                {trend}
              </span>
            )}
          </div>

          {/* Progress Bar (Visual Polish) */}
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-4 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "70%" }}
              transition={{ duration: 1.5, delay: 0.5 }}
              className="h-full bg-orange-600"
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MaintenanceRow({ id, cat, issue, priority }: any) {
  return (
    <TableRow className="hover:bg-slate-50 transition-colors">
      <TableCell className="font-bold text-slate-900">{id}</TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className="bg-slate-100 font-bold text-[10px] uppercase"
        >
          {cat}
        </Badge>
      </TableCell>
      <TableCell className="text-slate-600 text-sm">{issue}</TableCell>
      <TableCell>
        <Badge
          className={cn(
            "font-bold text-[10px] uppercase text-white border-none",
            priority === "Critical" ? "bg-red-600" : "bg-orange-500",
          )}
        >
          {priority}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <Button size="sm" variant="ghost" className="text-orange-600 font-bold">
          Edit
        </Button>
      </TableCell>
    </TableRow>
  );
}
