"use client";
import React, { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";
import { Input } from "@/components/ui/input";
import { addDays, format } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  MapPin,
  Calendar as CalendarIcon,
  Construction,
  CheckCircle2,
  Info,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import Location from "@/components/Location";
import { Calendar } from "@/components/ui/calendar";
import { fetchAssetsAction } from "@/app/actions/assets";

type Spec = { label: string; value: string | number };
type Asset = {
  id: string;
  name: string;
  priceDay?: number;
  status?: string;
  specs?: Record<string, any> | null;
};

export default function Page() {
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });

  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        const response = await fetchAssetsAction();
        if (!mounted) return;
        setAssets(response ?? []);
      } catch (e) {
        console.error('fetchAssetsAction error', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <NavBar />

      <div className="min-h-screen flex  flex-wrap bg-slate-50 dark:bg-zinc-950 font-sans">
        <div className="container flex lg:w-2/3  mx-auto px-2 py-8 w-full ">
          <div className="w-full">
            <div className="flex items-center gap-4 mb-10 overflow-x-auto pb-2 no-scrollbar">
              <Step number="01" label="Search" active />
              <Separator className="w-12 bg-slate-200" />
              <Step number="02" label="Choose" />
              <Separator className="w-12 bg-slate-200" />
              <Step number="03" label="Book" />
            </div>
            <div className="max-w-screen-2xl mx-auto px-6 py-8 space-y-12">
              {/* 1. Fleet Finder Section */}
              <motion.section
                initial={{ opacity: 1, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 2 }}
                className="bg-white  dark:bg-zinc-900 p-6 rounded-r-lg shadow-sm border-l-4 border-amber-600"
              >
                <h2 className="text-2xl font-black tracking-tight mb-6 uppercase italic">
                  Fleet Finder
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2  gap-4">
                  <SearchField
                    label="Location"
                    icon={<MapPin size={18} />}
                    placeholder="Branch or City"
                  />

                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                      {" "}
                      Pickup & Return{" "}
                    </label>
                    <div className="grid gap-2">
                      <Popover>
                        <PopoverTrigger
                          render={
                            <Button
                              id="date"
                              variant={"outline"}
                              className={cn(
                                "h-12 justify-start text-left font-medium bg-zinc-50 border-none border-b-2 border-transparent focus:border-orange-600 rounded-none px-3",
                                !date && "text-muted-foreground",
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                              {date?.from ? (
                                date.to ? (
                                  <>
                                    {format(date.from, "LLL dd, y")} -{" "}
                                    {format(date.to, "LLL dd, y")}
                                  </>
                                ) : (
                                  format(date.from, "LLL dd, y")
                                )
                              ) : (
                                <span>Select Dates</span>
                              )}
                            </Button>
                          }
                        ></PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-0 rounded-none border-2"
                          align="start"
                        >
                          <Calendar
                            mode="range"
                            defaultMonth={date?.from}
                            selected={date}
                            onSelect={setDate}
                            numberOfMonths={2}
                            className="rounded-none"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                      Category
                    </label>
                    <Select>
                      <SelectTrigger className="h-12 bg-zinc-50 border-none border-b-2 border-transparent focus:ring-orange-600 rounded-none transition-all">
                        <div className="flex items-center gap-2">
                          <Construction
                            size={18}
                            className="text-muted-foreground"
                          />
                          <SelectValue placeholder="Construction" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="construction">
                          Construction
                        </SelectItem>
                        <SelectItem value="logistics">Logistics</SelectItem>
                        <SelectItem value="agriculture">Agriculture</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <Button className="w-full rounded-md cursor-pointer h-12 bg-linear-to-r from-amber-950 to-amber-500 text-white font-black uppercase tracking-widest text-xs hover:opacity-90 active:scale-95 transition-all">
                      <Search className="mr-2 h-4 w-4" />
                      Update Results
                    </Button>
                  </div>
                </div>
              </motion.section>

              {/* 2. Active Filters Row */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 2 }}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground mr-1">
                      price range Filters:
                    </span>

                    <Select defaultValue="all">
                      <SelectTrigger
                        className="h-9 w-45 bg-white dark:bg-zinc-900 border-none border-b-2 border-transparent 
         focus:border-orange-600 focus:ring-0 cursor-pointer rounded-sm  font-bold text-xs uppercase tracking-tight shadow-sm transition-all hover:bg-zinc-50"
                      >
                        <SelectValue placeholder="Price Range" />
                      </SelectTrigger>

                      <SelectContent className="rounded-md border-2 border-zinc-100 dark:border-zinc-800">
                        <SelectItem
                          value="all price"
                          className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                        >
                          All Prices
                        </SelectItem>
                        <SelectItem
                          value="budget"
                          className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                        >
                          $500 - $1,500
                        </SelectItem>
                        <SelectItem
                          value="mideum"
                          className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                        >
                          $1,500 - $3,500
                        </SelectItem>
                        <SelectItem
                          value="heavy"
                          className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                        >
                          $3,500 - $5,000+
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Badge className="bg-orange-600/10 text-orange-600 border-none px-3 py-1.5 rounded-sm font-bold text-xs flex items-center gap-2">
                    Available Now
                    <CheckCircle2 size={14} />
                  </Badge>
                  <Button
                    variant="link"
                    className="text-xs font-bold text-orange-600  hover:no-underline cursor-pointer hover:text-orange-700"
                  >
                    Clear All
                  </Button>
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  Showing{" "}
                  <span className="font-black text-foreground">
                    {loading ? "..." : assets.length}
                  </span>{" "}
                  heavy vehicles
                </div>
              </motion.div>

              {/* 3. Vehicle List */}
              <div className="space-y-6">
                {loading ? (
                  <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-16 text-center font-black uppercase tracking-widest text-slate-500">
                    Loading vehicle data...
                  </div>
                ) : assets.length === 0 ? (
                  <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-16 text-center font-black uppercase tracking-widest text-slate-500">
                    No vehicles available yet.
                  </div>
                ) : (
                  assets.map((asset: Asset) => {
                    const specs = (asset.specs ?? {}) as Record<string, any>;
                    return (
                      <VehicleCard
                        key={asset.id}
                        title={asset.name}
                        price={asset.priceDay?.toFixed?.(0) ?? "0"}
                        status={String(asset.status).replaceAll("_", " ")}
                        image={`https://picsum.photos/seed/${asset.id}/900/600`}
                        specs={[
                          {
                            label: "Payload Capacity",
                            value: specs.maxReach ?? "N/A",
                          },
                          {
                            label: "Engine Power",
                            value: specs.engine ?? "N/A",
                          },
                          {
                            label: "Fuel Type",
                            value: specs.fuelType ?? "N/A",
                          },
                          {
                            label: "Operator",
                            value: specs.operator ?? "Unassigned",
                          },
                        ]}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container lg:w-1/3 w-full  mx-auto px-2 pb-4">
          <Location />
        </div>
      </div>
    </div>
  );
}

function SearchField({
  label,
  icon,
  placeholder,
}: {
  label: string;
  icon: React.ReactNode;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
        {label}
      </label>
      <div className="relative group">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-orange-600 transition-colors">
          {icon}
        </div>
        <Input
          className="h-12 pl-10 bg-zinc-50 border-none border-b-2 border-transparent focus-visible:ring-0
           focus-visible:border-orange-600 rounded-none transition-all placeholder:text-zinc-400 font-medium"
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

function Step({
  number,
  label,
  active = false,
}: {
  number: string;
  label: string;
  active?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <span
        className={`w-8 h-8 rounded flex items-center justify-center font-bold text-sm ${active ? "bg-orange-600 text-white" : "bg-slate-200 text-slate-500"}`}
      >
        {number}
      </span>
      <span
        className={`font-bold tracking-tight uppercase text-sm ${active ? "text-orange-600" : "text-slate-400"}`}
      >
        {label}
      </span>
    </div>
  );
}
function VehicleCard({ title, price, status, image, specs }: { title: string; price: string; status: string; image: string; specs: Spec[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-zinc-900 group relative flex flex-col 
      lg:flex-row overflow-hidden border border-zinc-100 dark:border-zinc-800 hover:shadow-xl 
      transition-all duration-300"
    >
      {/* Image Area */}
      <div className="lg:w-80 h-56 lg:h-auto overflow-hidden bg-zinc-100 relative">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-4 left-4">
          <Badge
            className={`${status === "Available" ? "bg-orange-600" : "bg-zinc-600"} text-white border-none font-black uppercase text-[10px] rounded-sm`}
          >
            {status}
          </Badge>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2 gap-4">
            <h3 className="text-xl font-black uppercase tracking-tight italic group-hover:text-orange-600 transition-colors">
              {title}
            </h3>
            <div className="text-right shrink-0">
              <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                Rate From
              </div>
              <div className="text-2xl font-black text-orange-600">
                ${price}
                <span className="text-xs text-muted-foreground">/day</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6 mb-6">
            {specs.map((spec: Spec, i: number) => (
              <div key={i}>
                <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">
                  {spec.label}
                </div>
                <div className="font-bold text-sm">{spec.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <Button className="flex-1 bg-linear-to-r cursor-pointer rounded-md from-orange-950 to-amber-500 text-white font-black uppercase tracking-widest text-xs py-6 shadow-md hover:opacity-90 active:scale-[0.98] transition-all">
            Choose Vehicle <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="px-6 h-12 border-2 rounded-md font-bold uppercase tracking-widest text-[10px] hover:bg-zinc-50"
          >
            Full Specs
          </Button>
        </div>
      </div>

      {/* Decorative Bottom Bar */}
      <div className="absolute bottom-0 left-0 w-0 h-1 bg-orange-600 group-hover:w-full transition-all duration-500" />
    </motion.div>
  );
}
