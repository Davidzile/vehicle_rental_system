"use client";
import React, { useEffect, useState, useMemo } from "react";
import {
  CheckCircle,
  Eye,
  Filter,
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
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { fetchBookingsAction } from "@/app/actions/bookings";
import { approveBookingAction, rejectBookingAction } from "@/app/actions/rentals";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const PAGE_SIZE = 10;

export default function RentalRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchBookingsAction();
        const mapped = (result ?? []).map((booking: any) => ({
          bookingId: booking.id,
          id: booking.bookingRef ?? `#REQ-${booking.id}`,
          client: booking.user?.name ?? booking.user?.email ?? "Customer",
          contact: booking.user?.phone ?? "No contact",
          initial: booking.user?.name?.slice(0, 2).toUpperCase() ?? "CU",
          vehicle: booking.asset?.name ?? "Unnamed Asset",
          sku: booking.asset?.id ?? "N/A",
          type: booking.asset?.category ?? "Logistics",
          status: booking.status ?? "PENDING",
          totalPrice: booking.totalPrice,
        }));
        setRequests(mapped);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const totalPages = Math.max(1, Math.ceil(requests.length / PAGE_SIZE));
  const pagedRequests = useMemo(
    () => requests.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [requests, page]
  );

  return (
    <div className="space-y-6">
      <Toaster />
      <h2 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
        Rental Request Management
      </h2>

      {/* --- FILTER BAR --- */}
      <div className="bg-white dark:bg-slate-900 p-3 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mr-2 px-2">
            Filter Status:
          </span>
          <Button size="sm" className="bg-orange-100 rounded-lg text-orange-700 hover:bg-orange-200 font-bold border-none">
            Pending
          </Button>
          <Button size="sm" variant="ghost" className="font-bold rounded-lg text-slate-500">
            Active
          </Button>
          <Button size="sm" variant="ghost" className="font-bold rounded-lg text-slate-500">
            Completed
          </Button>
        </div>
        <Button variant="outline" size="sm" className="gap-2 rounded-lg font-bold text-xs uppercase tracking-wider">
          <Filter size={14} /> Filters
        </Button>
      </div>

      {/* --- TABLE --- */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">Request ID</TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">Client Name</TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">Vehicle</TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">Project</TableHead>
              <TableHead className="font-black text-[10px] uppercase tracking-widest px-6">Status</TableHead>
              <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="px-6 py-16 text-center text-slate-500 font-black uppercase tracking-widest">
                  Loading rental requests...
                </TableCell>
              </TableRow>
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-6 py-16 text-center text-slate-500 font-black uppercase tracking-widest">
                  No rental requests available.
                </TableCell>
              </TableRow>
            ) : (
              pagedRequests.map((req) => (
                <TableRow
                  key={req.id}
                  className={cn(
                    "group hover:bg-slate-50/50 dark:hover:bg-slate-800/30",
                    req.status === "REJECTED" && "opacity-60",
                  )}
                >
                  <TableCell className="px-6 py-5 font-bold text-orange-600">{req.id}</TableCell>
                  <TableCell className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-600">
                        {req.initial}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-tight">{req.client}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Contact: {req.contact}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{req.vehicle}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase">SKU: {req.sku}</p>
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <Badge variant="outline" className="text-[9px] uppercase font-black bg-slate-50 dark:bg-slate-800">
                      {req.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <StatusBadge status={req.status} />
                  </TableCell>
                  <TableCell className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-orange-600">
                        <Eye size={16} />
                      </Button>
                      {req.status !== "REJECTED" && req.status !== "CONFIRMED" && req.status !== "COMPLETED" ? (
                        <>
                          <Button
                            size="sm"
                            disabled={actioningId === req.bookingId}
                            className="bg-orange-600 hover:bg-orange-700 text-white font-bold h-8 text-[11px] px-3 gap-1"
                            onClick={async () => {
                              setActioningId(req.bookingId);
                              const res = await approveBookingAction(req.bookingId);
                              if (res.success) {
                                setRequests((prev) => prev.map((r) => r.bookingId === req.bookingId ? { ...r, status: "CONFIRMED" } : r));
                                toast.success("Booking approved");
                              } else {
                                toast.error("Failed to approve booking");
                              }
                              setActioningId(null);
                            }}
                          >
                            <CheckCircle size={14} /> Approve
                          </Button>
                          <Button
                            variant="link"
                            disabled={actioningId === req.bookingId}
                            className="text-red-500 font-bold text-[11px] h-8 px-2"
                            onClick={async () => {
                              setActioningId(req.bookingId);
                              const res = await rejectBookingAction(req.bookingId);
                              if (res.success) {
                                setRequests((prev) => prev.map((r) => r.bookingId === req.bookingId ? { ...r, status: "REJECTED" } : r));
                                toast.info("Booking rejected");
                              } else {
                                toast.error("Failed to reject booking");
                              }
                              setActioningId(null);
                            }}
                          >
                            Reject
                          </Button>
                        </>
                      ) : (
                        <span className="text-[10px] font-black uppercase text-slate-400 pr-4">Processed</span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {!loading && requests.length > 0 && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4">
            <PaginationBar
              page={page}
              totalPages={totalPages}
              onChange={setPage}
              totalItems={requests.length}
              itemsPerPage={PAGE_SIZE}
            />
          </div>
        )}
      </div>

      {/* --- BENTO KPI SUMMARY --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <SummaryCard
          title="Pending Approvals"
          value={requests.filter((r) => r.status === "PENDING").length.toString()}
          icon={<TrendingUp size={16} />}
          trend="Live from database"
          className="bg-orange-600 text-white"
        />
        <SummaryCard
          title="Confirmed Rentals"
          value={requests.filter((r) => r.status === "CONFIRMED").length.toString()}
          icon={<CheckCircle size={16} />}
          trend="Currently active"
          className="bg-white dark:bg-slate-900 border-l-4 border-orange-600"
        />
        <SummaryCard
          title="Total Requests"
          value={requests.length.toString()}
          unit=""
          icon={<Gauge size={16} />}
          trend="All time"
          className="bg-slate-900 text-white"
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-orange-100 text-orange-700 border-orange-200",
    ACTIVE: "bg-blue-100 text-blue-700 border-blue-200",
    CONFIRMED: "bg-green-100 text-green-700 border-green-200",
    REJECTED: "bg-red-100 text-red-700 border-red-200",
    COMPLETED: "bg-slate-100 text-slate-600 border-slate-200",
  };
  const dotColors: Record<string, string> = {
    PENDING: "bg-orange-500",
    ACTIVE: "bg-blue-500",
    CONFIRMED: "bg-green-500",
    REJECTED: "bg-red-500",
    COMPLETED: "bg-slate-400",
  };
  return (
    <div className={cn("inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase border", styles[status] ?? "bg-slate-100 text-slate-500 border-slate-200")}>
      <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", dotColors[status] ?? "bg-slate-400")} />
      {status}
    </div>
  );
}

function SummaryCard({ title, value, unit, trend, icon, desc, action, className }: any) {
  return (
    <Card className={cn("border-none shadow-sm h-48 flex flex-col justify-between p-6", className)}>
      <div>
        <h4 className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-4">{title}</h4>
        {desc ? (
          <>
            <p className="text-lg font-black leading-tight mb-2">{value}</p>
            <p className="text-[10px] opacity-60 leading-relaxed font-medium">{desc}</p>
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
