"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Tractor, Receipt, FileCheck, BarChart3, Settings, HelpCircle, UserRoundCog, LogOut, Users } from 'lucide-react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { useTransition } from "react";
import { logoutAction } from "@/app/actions/logout";

const baseNavItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Fleet", href: "/dashboard/vehicles", icon: Tractor },
  { name: "Rentals", href: "/dashboard/rentals", icon: Receipt },
  { name: "Inspections", href: "/dashboard/operators", icon: FileCheck },
  { name: "Reports", href: "/dashboard/reports", icon: BarChart3 },
  { name: "Operators", href: "/dashboard/operators/List", icon: UserRoundCog },
];

const adminOnlyItems = [
  { name: "Users", href: "/dashboard/users", icon: Users },
];

const operatorItems = [
  { name: "Inspections", href: "/dashboard/operators", icon: FileCheck },
];

const bottomNavItems = [
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
  { name: "Support", href: "/support", icon: HelpCircle },
];

interface SidebarProps {
  role?: string;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
      window.location.href = "/auth/login";
    });
  };

  const navItems =
    role === "OPERATOR"
      ? [...operatorItems, ...bottomNavItems]
      : [
          ...baseNavItems,
          ...(role === "ADMIN" ? adminOnlyItems : []),
          ...bottomNavItems,
        ];

  return (
    <div className="flex flex-col h-full py-6">
      <div className="px-6 mb-8">
        <Logo />
        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">The Digital Foreman</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-l-md font-bold transition-all duration-200",
                isActive
                  ? "text-orange-600 bg-orange-50 border-r-4 border-orange-600 translate-x-1"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              )}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button
          onClick={handleLogout}
          disabled={isPending}
          className="w-full cursor-pointer bg-orange-600 hover:bg-orange-700 text-white py-6 rounded-md font-bold mb-2 shadow-md gap-2"
        >
          <LogOut size={18} /> {isPending ? "Logging out..." : "Sign Out"}
        </Button>
      </div>
    </div>
  );
}
