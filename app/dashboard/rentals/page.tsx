"use client";
import React, { useEffect, useState } from "react";
import {
  CheckCircle,
  Eye,
  Filter,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ArrowRight,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { fetchBookingsAction } from "@/app/actions/bookings";

export default function RentalRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchBookingsAction();
        const mapped = (result ?? []).map((booking: any) => ({
          id: booking.bookingRef ?? `#REQ-${booking.id}`,
          client: booking.user?.name ?? booking.user?.email ?? "Customer",
          contact: booking.user?.phone ?? "No contact",
          initial: booking.user?.name?.slice(0, 2).toUpperCase() ?? "CU",
          vehicle: booking.asset?.name ?? "Unnamed Asset",
          sku: booking.asset?.id ?? "N/A",
          type: booking.asset?.category ?? "Logistics",
          status: booking.status ?? "Pending",
          totalPrice: booking.totalPrice,
        }));
        setRequests(mapped);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
        Rental Request Management
      </h2>

      {/* --- FILTER BAR --- */}
      <div className="bg-white dark:bg-slate-900 p-3 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mr-2 px-2">
            Filter Status:
          </span>
          <Button
            size="sm"
            className="bg-orange-100  rounded-lg text-orange-700 hover:bg-orange-200 font-bold border-none"
          >
            Pending
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="font-bold rounded-lg text-slate-500"
          >
            Active
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="font-bold rounded-lg text-slate-500"
          >
            Completed
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 rounded-lg font-bold text-xs uppercase tracking-wider"
        >
          <Filter size={14} /> Filters
        </Button>
      </div>

      {/* --- TABLE --- */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">
                Request ID
              </TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">
                Client Name
              </TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">
                Vehicle
              </TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">
                Project
              </TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">
                Status
              </TableHead>
              <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-6 py-16 text-center text-slate-500 font-black uppercase tracking-widest"
                >
                  Loading rental requests...
                </TableCell>
              </TableRow>
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-6 py-16 text-center text-slate-500 font-black uppercase tracking-widest"
                >
                  No rental requests available.
                </TableCell>
              </TableRow>
            ) : (
              requests.map((req) => (
                <TableRow
                  key={req.id}
                  className={cn(
                    "group hover:bg-slate-50/50 dark:hover:bg-slate-800/30",
                    req.status === "Rejected" && "opacity-60",
                  )}
                >
                  <TableCell className="px-6 py-5 font-bold text-orange-600">
                    {req.id}
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-600">
                        {req.initial}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-tight">
                          {req.client}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          Contact: {req.contact}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      {req.vehicle}
                    </p>
                    <p className="text-[9px] font-black text-slate-400 uppercase">
                      SKU: {req.sku}
                    </p>
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <Badge
                      variant="outline"
                      className="text-[9px] uppercase font-black bg-slate-50 dark:bg-slate-800"
                    >
                      {req.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <StatusBadge status={req.status} />
                  </TableCell>
                  <TableCell className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-orange-600"
                      >
                        <Eye size={16} />
                      </Button>
                      {req.status !== "Rejected" ? (
                        <>
                          <Button
                            size="sm"
                            className="bg-orange-600 hover:bg-orange-700 text-white font-bold h-8 text-[11px] px-3 gap-1"
                          >
                            <CheckCircle size={14} /> Approve
                          </Button>
                          <Button
                            variant="link"
                            className="text-red-500 font-bold text-[11px] h-8 px-2"
                          >
                            Reject
                          </Button>
                        </>
                      ) : (
                        <span className="text-[10px] font-black uppercase text-slate-400 pr-4">
                          Processed
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* --- PAGINATION --- */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-[10px] font-bold text-slate-400 uppercase">
            Showing <span className="text-slate-900 dark:text-white">1-4</span>{" "}
            of 124
          </p>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ChevronLeft size={16} />
            </Button>
            <Button size="sm" className="h-8 w-8 bg-orange-600 font-bold">
              1
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 font-bold">
              2
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </div>

      {/* --- BENTO KPI SUMMARY --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <SummaryCard
          title="Pending Approvals"
          value="14"
          icon={<TrendingUp size={16} />}
          trend="+5 from yesterday"
          className="bg-orange-600 text-white"
        />
        <SummaryCard
          title="Urgent Review"
          value="CAT 797F"
          desc="Request #REQ-2024-0891 requires immediate manager verification."
          action="Take Action"
          className="bg-white dark:bg-slate-900 border-l-4 border-orange-600"
        />
        <SummaryCard
          title="Avg Response Time"
          value="2.4"
          unit="hrs"
          icon={<Gauge size={16} />}
          trend="Within Optimal KPI"
          className="bg-slate-900 text-white"
        />
      </div>
    </div>
  );
}
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-orange-100 text-orange-700 border-orange-200",
    Reviewing: "bg-blue-100 text-blue-700 border-blue-200",
    Rejected: "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase border",
        styles[status],
      )}
    >
      <div
        className={cn(
          "w-1.5 h-1.5 rounded-full mr-1.5",
          status === "Pending" ? "bg-orange-500" : "bg-current",
        )}
      />
      {status}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  unit,
  trend,
  icon,
  desc,
  action,
  className,
}: any) {
  return (
    <Card
      className={cn(
        "border-none shadow-sm h-48 flex flex-col justify-between p-6",
        className,
      )}
    >
      <div>
        <h4 className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-4">
          {title}
        </h4>
        {desc ? (
          <>
            <p className="text-lg font-black leading-tight mb-2">
              {value} Maintenance
            </p>
            <p className="text-[10px] opacity-60 leading-relaxed font-medium">
              {desc}
            </p>
          </>
        ) : (
          <p className="text-5xl font-black tracking-tighter">
            {value}
            {unit && <span className="text-lg ml-1">{unit}</span>}
          </p>
        )}
      </div>
      {trend && (
        <div className="flex items-center text-[10px] font-bold opacity-80 gap-1">
          {icon} {trend}
        </div>
      )}
      {action && (
        <button className="flex items-center text-[10px] font-black uppercase tracking-widest gap-1 hover:underline text-orange-600">
          {action} <ArrowRight size={12} />
        </button>
      )}
    </Card>
  );
}
