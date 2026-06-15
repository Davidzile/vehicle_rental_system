"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/CountUp";
import { motion } from "framer-motion";
import { RentalsChart } from "@/components/RentalsChart";
import { RevenueMixChart } from "@/components/RevenuePie";
import { fetchDashboardSummaryAction, fetchMaintenanceTasksAction } from "@/app/actions/dashboard";

const PRIORITY_CONFIG: Record<string, { cls: string; label: string }> = {
  CRITICAL: { cls: "bg-red-600 text-white",    label: "Critical" },
  HIGH:     { cls: "bg-orange-500 text-white",  label: "High" },
  MEDIUM:   { cls: "bg-yellow-500 text-white",  label: "Medium" },
  LOW:      { cls: "bg-slate-400 text-white",   label: "Low" },
};

export default function FleetDashboard() {
  const [summary, setSummary] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchDashboardSummaryAction(), fetchMaintenanceTasksAction()])
      .then(([s, t]) => {
        setSummary(s ?? null);
        setTasks(t as any[]);
      })
      .finally(() => setLoading(false));
  }, []);

  // Use 0 while loading so CountUp animates from 0 to real value (no NaN)
  const stats = summary ?? {
    totalAssets: 0,
    activeRentals: 0,
    maintenanceAssets: 0,
    operatorUtilization: 0,
    revenue: 0,
  };

  return (
    <div className="space-y-8">
      {/* KPI STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatsCard
          title="Active Rentals"
          value={stats.activeRentals}
          sub="Active bookings"
          trend="+12% vs LY"
        />
        <StatsCard
          title="Maintenance"
          value={stats.maintenanceAssets}
          sub="Assets in service"
          color="text-red-600"
        />
        <StatsCard
          title="Revenue (MTD)"
          value={`$${Number(stats.revenue).toLocaleString()}`}
          sub="Industrial Leading"
          color="text-green-600"
        />
        <StatsCard
          title="Utilization"
          value={`${stats.operatorUtilization}%`}
          sub="Operators on duty"
          trend="High Demand"
        />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <RentalsChart />
        <RevenueMixChart />
      </div>

      {/* MAINTENANCE TABLE */}
      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b px-6 py-4 flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="text-orange-600" size={20} />
            Maintenance Tasks
            {tasks.length > 0 && (
              <span className="ml-2 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                {tasks.length}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-bold text-[10px] uppercase">Machine</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase">Category</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase">Issue Description</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase">Operator</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase">Priority</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase text-right">Amount Needed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-slate-400 font-bold text-sm uppercase">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : tasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">
                      <Wrench size={32} className="mx-auto text-slate-200 mb-2" />
                      <p className="text-slate-400 font-bold text-sm uppercase">No maintenance tasks reported</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  tasks.map((task) => (
                    <TableRow key={task.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="font-bold text-slate-900 text-sm">
                        {task.asset?.name}
                        <p className="text-[10px] font-mono text-slate-400">{task.asset?.id}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-slate-100 font-bold text-[10px] uppercase">
                          {task.asset?.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm max-w-[220px]">
                        <p className="line-clamp-2">{task.issueDescription}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-bold text-sm">{task.operator?.name}</p>
                        <p className="text-[10px] font-mono text-orange-600">{task.operator?.badgeId}</p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            "font-bold text-[10px] uppercase border-none",
                            PRIORITY_CONFIG[task.priority]?.cls ?? "bg-slate-400 text-white"
                          )}
                        >
                          {PRIORITY_CONFIG[task.priority]?.label ?? task.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-black text-sm">
                        {task.estimatedCost != null
                          ? `$${Number(task.estimatedCost).toLocaleString()}`
                          : <span className="text-slate-300 font-medium">—</span>}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCard({ title, value, sub, trend, color = "text-slate-900" }: any) {
  return (
    <motion.div>
      <Card className="border-none shadow-sm hover:shadow-md transition-shadow cursor-default bg-white dark:bg-slate-900">
        <CardContent className="p-4 sm:p-6">
          <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 truncate">
            {title}
          </p>
          <h3 className={cn("text-2xl sm:text-3xl font-black font-mono", color)}>
            <CountUp value={value} />
          </h3>
          <div className="flex items-center justify-between mt-3 sm:mt-4 gap-1">
            <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium truncate">{sub}</p>
            {trend && (
              <span className="text-[9px] sm:text-[10px] font-bold text-orange-600 shrink-0">{trend}</span>
            )}
          </div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 sm:mt-4 overflow-hidden">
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
