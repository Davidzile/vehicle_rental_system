import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { fetchMyStatsAction } from "@/app/actions/users";
import { CalendarDays, Tractor, DollarSign, Clock, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-600",
  COMPLETED: "bg-slate-100 text-slate-600",
};

export default async function CustomerDashboard() {
  const stats = await fetchMyStatsAction();
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as any;

  const cards = [
    {
      label: "Total Bookings",
      value: stats?.totalBookings ?? 0,
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active / Pending",
      value: stats?.activeBookings ?? 0,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Spent",
      value: `$${((stats?.totalSpent ?? 0) / 1000).toFixed(1)}k`,
      icon: DollarSign,
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-black uppercase italic tracking-tighter">
          Welcome back, {user?.name?.split(" ")[0] ?? "Customer"}
        </h1>
        <p className="text-slate-500 text-sm font-medium mt-1">
          Here's a summary of your fleet activity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 flex items-center gap-4 shadow-sm">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
              <c.icon size={22} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{c.label}</p>
              <p className="text-2xl font-black text-zinc-900 dark:text-white">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/vehicles"
          className="flex items-center justify-between bg-orange-600 hover:bg-orange-700 text-white rounded-xl p-6 font-black uppercase tracking-wider transition-all group"
        >
          <div className="flex items-center gap-3">
            <Tractor size={24} />
            <span>Browse &amp; Book Fleet</span>
          </div>
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </Link>
        <Link
          href="/customer/bookings"
          className="flex items-center justify-between bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl p-6 font-black uppercase tracking-wider transition-all group"
        >
          <div className="flex items-center gap-3">
            <CalendarDays size={24} />
            <span>View All Bookings</span>
          </div>
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Recent Bookings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black uppercase tracking-tight">Recent Bookings</h2>
          <Link href="/customer/bookings" className="text-[11px] font-bold text-orange-600 hover:underline uppercase tracking-widest">
            View all
          </Link>
        </div>

        {!stats?.recentBookings?.length ? (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-12 text-center">
            <Tractor size={40} className="mx-auto text-zinc-300 mb-3" />
            <p className="font-black uppercase text-zinc-400 text-sm">No bookings yet</p>
            <Link href="/vehicles" className="mt-4 inline-block text-orange-600 font-bold text-sm hover:underline">
              Browse the fleet →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {stats.recentBookings.map((b: any) => (
              <div key={b.id} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center shrink-0">
                  <Tractor size={18} className="text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm uppercase truncate">{b.asset?.name ?? "Vehicle"}</p>
                  <p className="text-[11px] text-zinc-400 font-medium">
                    {format(new Date(b.startDate), "MMM d")} – {format(new Date(b.endDate), "MMM d, yyyy")}
                  </p>
                </div>
                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full shrink-0 ${STATUS_STYLE[b.status] ?? "bg-zinc-100 text-zinc-500"}`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
