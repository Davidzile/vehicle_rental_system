"use client";
import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Menu,
  LogIn,
  Truck,
  Tractor,
  HardHat,
  Globe,
  ArrowLeft,
  ChevronRight,
  LogInIcon,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const navItems = [
  { name: "Home", href: "/" },
  { name: "Reservations", href: "/vehicles" },
  { name: "About", href: "#about" },
  { name: "Help", href: "#help" },
];

export default function HerotopBar() {
  const [isSubMenuOpen, setIsSubMenuOpen] = React.useState(false);
  return (
    <motion.nav
      initial={{ y: 10 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="sticky top-0 z-50 w-full bg-white border-b border-gray-100"
    >
      <div className="container flex items-center justify-between py-2 relative">
        <Logo />
        <div className="hidden md:flex items-center gap-2">
          <NavigationMenu className="static">
            <NavigationMenuList className="gap-2">
              {navItems.map((item) => (
                <NavigationMenuItem key={item.name}>
                  <NavigationMenuLink
                    render={
                      <Link
                        href={item.href}
                        className="px-4 py-2 text-sm font-mono font-bold hover:text-orange-500  rounded-b-none  transition-colors"
                      >
                        {item.name}
                      </Link>
                    }
                  ></NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* --- DESKTOP BUTTONS --- */}
        <div className="hidden md:flex flex-row gap-2">
          <Link href="/auth/login">
            <Button
              className="rounded cursor-pointer bg-slate-900 text-bold text-white"
              variant="outline"
            >
              Login
            </Button>
          </Link>

          <Link href="/auth/register">
            <Button
              className="rounded cursor-pointer bg-slate-900 text-bold text-white mr-2"
              variant="outline"
            >
              Sign Up
            </Button>
          </Link>
        </div>

        <div className="md:hidden">
          <div className="md:hidden">
            <Sheet onOpenChange={() => setIsSubMenuOpen(false)}>
              <SheetTrigger
                render={
                  <button className="p-2 hover:bg-slate-100 rounded-md cursor-pointer">
                    <Menu className="h-6 w-6" />
                  </button>
                }
              />

              <SheetContent
                side="right"
                className="w-full sm:max-w-none h-screen border-none p-0 flex flex-col bg-white"
              >
                {!isSubMenuOpen && (
                  <div className="flex flex-col  pt-12 px-8 w-full sm:max-w-none h-screen border-none p-0  bg-white">
                    <div className="flex flex-col gap-2 flex-1">
                      {navItems.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="flex hover:bg-slate-100 hover:text-amber-500 font-mono  justify-between rounded-r-md hover:border-l-2 border-amber-500 p-4 text-xl font-semibold text-slate-700"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>

                    <div className="pb-10 space-y-4 flex gap-4">
                      <Link href="/auth/login">
                        <Button className="w-50 py-7 cursor-pointer text-lg rounded-md bg-amber-600">
                          <LogInIcon /> Login
                        </Button>
                      </Link>
                      <Link href="/auth/register">
                        {" "}
                        <Button className="w-30 py-7 cursor-pointer text-lg bg-amber-600  border-none rounded-md">
                          Sign Up
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
                ;
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
