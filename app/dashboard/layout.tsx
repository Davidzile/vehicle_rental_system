import React from 'react';
import {
  Search,
  Menu,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HugeiconsIcon } from '@hugeicons/react';
import { Notification } from '@hugeicons/core-free-icons';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import Link from 'next/link';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as any)?.role as string | undefined;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* --- DESKTOP SIDEBAR (Visible only on lg+) --- */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 hidden lg:flex flex-col z-40">
        <Sidebar role={role} />
      </aside>

      {/* --- TOPBAR --- */}
      <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 flex items-center justify-between px-4 md:px-8 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">

        <div className="flex items-center gap-4">
          {/* --- MOBILE MENU TRIGGER --- */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger render={
                <Button variant="ghost" size="icon" className="text-slate-600">
                  <Menu size={24} />
                </Button>
              }>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72 border-none">
                <Sidebar role={role} />
              </SheetContent>
            </Sheet>
          </div>

          <span className="text-lg font-black text-slate-900 dark:text-slate-100 hidden sm:block">
            Fleet Command
          </span>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <Input className="pl-9 w-48 xl:w-64 h-9 text-xs bg-slate-100 border-none focus-visible:ring-orange-500" placeholder="Search operations..." />
          </div>

          <ThemeToggle />

          <Link href="/dashboard/settings">
            <Button variant="ghost" size="icon" className="text-slate-500 hover:text-orange-500 transition-colors">
              <Settings size={20} />
            </Button>
          </Link>

          <Link href="/support">
            <Button variant="ghost" size="icon" className="text-slate-500 hover:text-orange-500 transition-colors">
              <HelpCircle size={20} />
            </Button>
          </Link>

          <Button variant="ghost" size="icon" className="text-slate-500 hover:text-orange-500 transition-colors">
            <HugeiconsIcon icon={Notification} size={20} />
          </Button>

          <div className="h-9 w-9 rounded-full border-2 border-orange-500 bg-slate-300 overflow-hidden cursor-pointer shadow-sm">
            {session?.user?.image ? (
              <img src={session.user.image} alt="User" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-black text-slate-600">
                {session?.user?.name?.charAt(0)?.toUpperCase() ?? "U"}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT (Adjusts margin based on screen size) --- */}
      <main className="lg:ml-64 pt-16 min-h-screen">
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
