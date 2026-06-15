"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Tractor, CalendarDays, UserCircle,
  Bell, HelpCircle, LogOut, Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { useTransition } from "react";
import { authClient } from "@/lib/auth-client";

const NAV = [
  { label: "Dashboard", href: "/customer", icon: LayoutDashboard },
  { label: "Browse Fleet", href: "/customer/fleet", icon: Tractor },
  { label: "My Bookings", href: "/customer/bookings", icon: CalendarDays },
  { label: "Notifications", href: "/customer/notifications", icon: Bell },
  { label: "Profile", href: "/customer/profile", icon: UserCircle },
];

export default function CustomerSidebar({
  user,
}: {
  user: { name: string; email: string; image?: string | null };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await authClient.signOut();
      router.push("/auth/login");
    });
  };

  return (
    <div className="flex flex-col h-full py-6 text-white">
      {/* Logo */}
      <div className="px-6 mb-8">
        <Logo />
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">
          Customer Portal
        </p>
      </div>

      {/* User chip */}
      <div className="mx-4 mb-6 flex items-center gap-3 bg-slate-800 rounded-lg px-3 py-3">
        <div className="w-9 h-9 rounded-full bg-orange-600 flex items-center justify-center font-black text-sm shrink-0 overflow-hidden">
          {user.image ? (
            <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </div>
        <div className="min-w-0">
          <p className="font-black text-sm truncate">{user.name}</p>
          <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
        </div>
      </div>

      {/* Book Now CTA */}
      <div className="px-4 mb-4">
        <Link
          href="/customer/fleet"
          className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest py-3 rounded-md transition-all"
        >
          <Plus size={14} /> Book a Vehicle
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/customer"
              ? pathname === "/customer"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-l-md font-bold text-sm transition-all",
                isActive
                  ? "text-orange-500 bg-orange-900/30 border-r-4 border-orange-500"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-4 pt-4 border-t border-slate-800 space-y-2 mt-4">
        <Link
          href="/support"
          className="flex items-center gap-3 px-4 py-2 text-slate-400 text-sm font-bold hover:text-white transition-colors"
        >
          <HelpCircle size={18} /> Support
        </Link>
        <button
          onClick={handleLogout}
          disabled={pending}
          className="w-full flex items-center gap-3 px-4 py-3 bg-slate-800 hover:bg-red-900/40 text-slate-300 hover:text-red-400 rounded-md font-bold text-sm transition-all cursor-pointer"
        >
          <LogOut size={18} /> {pending ? "Signing out…" : "Sign Out"}
        </button>
      </div>
    </div>
  );
}
