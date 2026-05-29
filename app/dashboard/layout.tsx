import React from 'react';
import { 
  LayoutDashboard, Tractor, Receipt, FileCheck, 
  BarChart3, Settings, HelpCircle, Plus, Search,
  Menu
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HugeiconsIcon } from '@hugeicons/react';
import { Notification, Notification01Icon } from '@hugeicons/core-free-icons';
import { Sidebar } from '@/components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 ">
      
      {/* --- DESKTOP SIDEBAR (Visible only on lg+) --- */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 hidden lg:flex flex-col z-40">
        <Sidebar />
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
                </Button>}>
      
              </SheetTrigger>
              {/* Full Width for Mobile Tesla-style feel, or standard 3/4 */}
              <SheetContent side="left" className="p-0 w-72 border-none">
                <Sidebar />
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

          <Button variant="ghost" size="icon" className="text-slate-500 hover:text-orange-500 transition-colors">
            <HugeiconsIcon icon={Notification} size={20} />
          </Button>
          
          <div className="h-9 w-9 rounded-full border-2 border-orange-500 bg-slate-300 overflow-hidden cursor-pointer shadow-sm">
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCg6D2xIlYrVHk5b4XOmm79h07T5aLsTivzsqf-OFn_b945wLiY5UXUxiUc9D_rCmHHiJJHmBMo0S4I_kKvN1g77lNvAgdP6Tf2OjR98BB5e_S6ho5eWGGej-qcFX2EdSJ_gRFqXKo0kJSJgc_7lk9mkj2BimtTTWFzTAVlaFCW52dbJb_RxDn6u78TAj1T-i7L0zc1RRt0SwXMGNWOmlTKyzmICZepolXlSn2Kf9WnieC7Uncs6EfQ9Mcn1HiCUgSybD4pPxCbUO_Y" alt="Admin" className="w-full h-full object-cover" />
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

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-all",
        active
          ? "text-orange-600 bg-orange-50 dark:bg-orange-900/20"
          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}