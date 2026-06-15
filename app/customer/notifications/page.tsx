import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { format, isAfter, isBefore, addDays } from "date-fns";
import { Bell, CheckCircle2, Clock, XCircle, CalendarDays, Tractor } from "lucide-react";

type NotificationItem = {
  id: string;
  type: "success" | "warning" | "info" | "error";
  title: string;
  body: string;
  time: string;
};

const ICON_MAP = {
  success: CheckCircle2,
  warning: Clock,
  info: CalendarDays,
  error: XCircle,
};

const STYLE_MAP = {
  success: "bg-green-50 text-green-600 border-green-100",
  warning: "bg-amber-50 text-amber-600 border-amber-100",
  info: "bg-blue-50 text-blue-600 border-blue-100",
  error: "bg-red-50 text-red-600 border-red-100",
};

export default async function NotificationsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { asset: true },
    orderBy: { startDate: "desc" },
  });

  const now = new Date();
  const notifications: NotificationItem[] = [];

  for (const b of bookings) {
    const start = new Date(b.startDate);
    const end = new Date(b.endDate);
    const ref = b.bookingRef.slice(0, 8).toUpperCase();

    if (b.status === "CONFIRMED") {
      notifications.push({
        id: `confirmed-${b.id}`,
        type: "success",
        title: "Booking Confirmed",
        body: `Your booking for ${b.asset.name} (Ref: ${ref}) has been confirmed.`,
        time: format(start, "MMM d, yyyy"),
      });
    }

    if (b.status === "PENDING") {
      notifications.push({
        id: `pending-${b.id}`,
        type: "warning",
        title: "Payment Pending",
        body: `Complete payment for ${b.asset.name} (Ref: ${ref}) to confirm your reservation.`,
        time: format(start, "MMM d, yyyy"),
      });
    }

    if (b.status === "CANCELLED") {
      notifications.push({
        id: `cancelled-${b.id}`,
        type: "error",
        title: "Booking Cancelled",
        body: `Your booking for ${b.asset.name} (Ref: ${ref}) has been cancelled.`,
        time: format(start, "MMM d, yyyy"),
      });
    }

    if (b.status === "CONFIRMED" && isAfter(start, now) && isBefore(start, addDays(now, 3))) {
      notifications.push({
        id: `upcoming-${b.id}`,
        type: "info",
        title: "Upcoming Rental",
        body: `Reminder: ${b.asset.name} pickup on ${format(start, "EEEE, MMM d")} — be ready!`,
        time: "Upcoming",
      });
    }

    if (b.status === "COMPLETED") {
      notifications.push({
        id: `completed-${b.id}`,
        type: "info",
        title: "Rental Completed",
        body: `Your rental of ${b.asset.name} (Ref: ${ref}) is complete. Thank you!`,
        time: format(end, "MMM d, yyyy"),
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black uppercase italic tracking-tighter">Notifications</h1>
        <p className="text-slate-500 text-sm font-medium mt-1">
          Activity and updates for your bookings
        </p>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-16 text-center">
          <Bell size={40} className="mx-auto text-zinc-300 mb-3" />
          <p className="font-black uppercase text-zinc-400 text-sm">No notifications yet</p>
          <p className="text-zinc-400 text-xs mt-1">Activity from your bookings will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = ICON_MAP[n.type];
            return (
              <div
                key={n.id}
                className={`flex items-start gap-4 bg-white dark:bg-zinc-900 rounded-xl border p-4 shadow-sm ${STYLE_MAP[n.type].split(" ").slice(2).join(" ")}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${STYLE_MAP[n.type].split(" ").slice(0, 2).join(" ")}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-black text-sm uppercase tracking-tight">{n.title}</p>
                    <span className="text-[10px] font-bold text-zinc-400 shrink-0">{n.time}</span>
                  </div>
                  <p className="text-sm text-zinc-500 font-medium mt-0.5">{n.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
