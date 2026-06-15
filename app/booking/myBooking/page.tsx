"use client";
import { useEffect, useState, useTransition } from "react";
import {
  Tractor,
  Calendar,
  MapPin,
  ShieldCheck,
  ChevronRight,
  Activity,
  Download,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import siteConfig from "@/lib/siteConfig";
import { fetchBookingsAction } from "@/app/actions/bookings";
import { exportReportAction } from "@/app/actions/reports";
import { toast } from "sonner";

type Booking = {
  id: number;
  bookingRef: string;
  startDate: Date | string;
  endDate: Date | string;
  totalPrice: number;
  status: string;
  asset: {
    id: string;
    name?: string;
    category?: string;
    serial?: string;
    specs?: Record<string, unknown> | null;
    [key: string]: unknown;
  };
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchBookingsAction();
        setBookings((result ?? []) as unknown as Booking[]);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div>
      <NavBar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black uppercase italic tracking-tighter">
                My Fleet Orders
              </h1>
              <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">
                Manage your active reservations and machine telemetry
              </p>
            </div>
            <Button
              variant="outline"
              className="border-2 font-black uppercase text-[10px] h-12"
              onClick={() =>
                startTransition(async () => {
                  try {
                    const res = await exportReportAction();
                    if (res.success) {
                      const blob = new Blob([res.content], { type: res.mimeType });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = res.fileName || "report.csv";
                      a.click();
                      URL.revokeObjectURL(url);
                      toast.success("Report downloaded");
                    } else {
                      toast.error(res.error ?? "Failed to export report");
                    }
                  } catch (err) {
                    console.error(err);
                    toast.error("Export failed");
                  }
                })
              }
              disabled={isPending}
            >
              <Download size={14} className="mr-2" /> {isPending ? "Exporting..." : "Export Statements"}
            </Button>
          </div>

          <div className="space-y-6">
            {loading ? (
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-16 text-center font-black uppercase tracking-widest text-slate-500">
                Loading bookings...
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-16 text-center font-black uppercase tracking-widest text-slate-500">
                No bookings found.
              </div>
            ) : (
              bookings.map((booking) => (
                <Card
                  key={booking.id}
                  className="overflow-hidden border-none shadow-xl rounded-3xl group"
                >
                  <div className="flex flex-col lg:flex-row">
                    <div className="bg-slate-900 lg:w-48 p-8 flex flex-col justify-between items-center text-center">
                      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-orange-500 mb-4">
                        <Tractor size={32} />
                      </div>
                      <div>
                        <Badge className="bg-green-500 text-[10px] font-black uppercase mb-2">
                          {booking.status}
                        </Badge>
                        <p className="text-[9px] font-mono text-slate-500 uppercase">
                          {booking.bookingRef}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 bg-white dark:bg-slate-900 p-8">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-2xl font-black uppercase italic tracking-tight">
                              {booking.asset.name ?? "Unknown Asset"}
                            </h3>
                            <p className="text-slate-400 font-bold text-[10px] uppercase">
                              {booking.asset.category ?? "Unknown"}{" "}
                              {booking.asset.serial ?? booking.asset.id}
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                              <Calendar size={14} className="text-orange-600" />
                              {new Date(booking.startDate).toLocaleDateString()} &ndash;{" "}
                              {new Date(booking.endDate).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                              <MapPin size={14} className="text-orange-600" />
                              Delivery to: Site Alpha (Mikocheni)
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl space-y-4">
                          <p className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-2">
                            <Activity size={12} /> Unit Health Status
                          </p>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-[9px] font-bold text-slate-500 uppercase">
                                Hydraulics
                              </p>
                              <p className="text-sm font-black italic">
                                {String(booking.asset.specs?.hydraulic ?? "N/A")}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-slate-500 uppercase">
                                Engine
                              </p>
                              <p className="text-sm font-black italic text-green-600">
                                {String(booking.asset.specs?.engine ?? "N/A")}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between lg:text-right">
                          <div>
                            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">
                              Total Amount Paid
                            </p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white leading-none">
                              {booking.totalPrice.toLocaleString()}
                              <span className="text-xs uppercase"> TZS</span>
                            </p>
                          </div>
                          <Link href={`/booking/${booking.id}`} className="w-full lg:w-auto inline-flex items-center justify-center bg-slate-900 hover:bg-orange-600 text-white font-black uppercase text-[10px] tracking-widest mt-6 h-12 px-4 rounded">
                            View Details
                            <ChevronRight size={14} className="ml-2" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          <div className="p-6 bg-orange-50 border border-orange-200 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <ShieldCheck className="text-orange-600" size={32} />
              <div>
                <p className="text-sm font-black uppercase tracking-tight">
                  Need technical support on-site?
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  Contact our 24/7 Field Maintenance Crew for{" "}
                  {bookings[0]?.asset?.name ?? "your booked asset"}.
                  <Link href={`tel:${siteConfig.phone}`}>{siteConfig.phone}</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
