"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import CustomerSidebar from "@/components/CustomerSidebar";
import { Button } from "@/components/ui/button";

interface CustomerTopbarProps {
  user: { name: string; email: string; image?: string | null };
}

export function CustomerTopbar({ user }: CustomerTopbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Topbar */}
      <header className="sticky top-0 z-30 h-14 flex items-center justify-between px-4 sm:px-6 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          {/* Mobile menu toggle — hidden on lg+ */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-slate-600 dark:text-slate-300"
            onClick={() => setOpen(true)}
          >
            <Menu size={22} />
          </Button>
          <div className="flex items-center gap-2">
            <span className="font-black uppercase tracking-tight text-sm text-slate-900 dark:text-slate-100">
              Customer Portal
            </span>
            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest hidden sm:inline">
              / {user.name}
            </span>
          </div>
        </div>

        <ThemeToggle />
      </header>

      {/* Mobile drawer overlay */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          {/* Drawer */}
          <aside className="absolute left-0 top-0 h-full w-72 bg-slate-900 shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-end px-4 pt-4 pb-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-slate-400 hover:text-white"
                onClick={() => setOpen(false)}
              >
                <X size={20} />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <CustomerSidebar user={user} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
