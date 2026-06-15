"use client";
import { useEffect, useState, useTransition } from "react";
import { fetchMyBookingsAction, cancelBookingAction } from "@/app/actions/users";
import { format } from "date-fns";
import { Tractor, XCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-600",
  COMPLETED: "bg-slate-100 text-slate-600",
};

type Booking = {
  id: number;
  bookingRef: string;
  startDate: Date | string;
  endDate: Date | string;
  totalPrice: number;
  status: string;
  asset: {
    id: string;
    name: string;
    category: string;
    branch?: { name: string; city: string } | null;
  };
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    fetchMyBookingsAction().then((data) => {
      setBookings(data as unknown as Booking[]);
      setLoading(false);
    });
  }, []);

  const handleCancel = (bookingId: number) => {
    setCancelId(bookingId);
    startTransition(async () => {
      const res = await cancelBookingAction(bookingId);
      if (res.success) {
        toast.success("Booking cancelled");
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: "CANCELLED" } : b))
        );
      } else {
        toast.error(res.error ?? "Could not cancel booking");
      }
      setCancelId(null);
    });
  };

  return (
    <div className="space-y-6">
      <Toaster />
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">My Bookings</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Your complete booking history</p>
        </div>
        <Link
          href="/vehicles"
          className="bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-md transition-all"
        >
          + New Booking
        </Link>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-16 text-center font-black uppercase text-sm text-zinc-400">
          Loading bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-16 text-center">
          <Tractor size={40} className="mx-auto text-zinc-300 mb-3" />
          <p className="font-black uppercase text-zinc-400 text-sm">No bookings found</p>
          <Link
            href="/vehicles"
            className="mt-4 inline-block text-orange-600 font-bold text-sm hover:underline"
          >
            Browse the fleet →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-5 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
                  <Tractor size={22} className="text-orange-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="font-black text-base uppercase tracking-tight">
                        {booking.asset.name}
                      </h3>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                        Ref: {booking.bookingRef.slice(0, 12).toUpperCase()}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-full shrink-0 ${
                        STATUS_STYLE[booking.status] ?? "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1">
                        Pickup
                      </p>
                      <p className="font-bold text-sm">
                        {format(new Date(booking.startDate), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1">
                        Return
                      </p>
                      <p className="font-bold text-sm">
                        {format(new Date(booking.endDate), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1">
                        Total
                      </p>
                      <p className="font-bold text-sm text-orange-600">
                        ${booking.totalPrice.toLocaleString()}
                      </p>
                    </div>
                    {booking.asset.branch && (
                      <div>
                        <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1">
                          Location
                        </p>
                        <p className="font-bold text-sm truncate">{booking.asset.branch.city}</p>
                      </div>
                    )}
                  </div>

                  {booking.status === "PENDING" && (
                    <div className="mt-4">
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={isPending && cancelId === booking.id}
                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <XCircle size={14} />
                        {isPending && cancelId === booking.id ? "Cancelling..." : "Cancel Booking"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
