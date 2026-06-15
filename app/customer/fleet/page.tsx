"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Calendar as CalendarIcon, Construction, CheckCircle2, ArrowRight, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { fetchAssetsAction, AssetFilters } from "@/app/actions/assets";
import { fetchBranchesAction } from "@/app/actions/branches";

type Branch = { id: number; name: string; city: string; status: string };
type Spec = { label: string; value: string | number };
type Asset = {
  id: string;
  name: string;
  category: string;
  priceDay: number;
  status: string;
  location: string;
  specs: Record<string, any> | null;
  branch: Branch | null;
};

export default function CustomerFleetPage() {
  const router = useRouter();

  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });

  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>("all");

  const [branches, setBranches] = useState<Branch[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBranchesAction().then((data) => setBranches(data as Branch[]));
  }, []);

  const loadAssets = useCallback(
    async (overrides?: Partial<AssetFilters>) => {
      setLoading(true);
      try {
        const filters: AssetFilters = {
          branchId:
            overrides?.branchId !== undefined
              ? overrides.branchId
              : selectedBranchId !== "all"
              ? Number(selectedBranchId)
              : undefined,
          category:
            overrides?.category !== undefined
              ? overrides.category
              : selectedCategory !== "all"
              ? selectedCategory
              : undefined,
          priceRange:
            overrides?.priceRange !== undefined
              ? overrides.priceRange
              : selectedPriceRange !== "all"
              ? selectedPriceRange
              : undefined,
          startDate: date?.from,
          endDate: date?.to,
        };
        const data = await fetchAssetsAction(filters);
        setAssets(data as Asset[]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    },
    [selectedBranchId, selectedCategory, selectedPriceRange, date],
  );

  useEffect(() => {
    loadAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClearAll = () => {
    setSelectedBranchId("all");
    setSelectedCategory("all");
    setSelectedPriceRange("all");
    setDate({ from: new Date(), to: addDays(new Date(), 7) });
    fetchAssetsAction({}).then((data) => setAssets(data as Asset[]));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-slate-100">
          Fleet Finder
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Search and reserve available heavy equipment.
        </p>
      </div>

      {/* Fleet Finder filters */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-lg shadow-sm border-l-4 border-orange-600"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Location / Branch */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
              Location
            </label>
            <Select value={selectedBranchId} onValueChange={(v) => setSelectedBranchId(v ?? "all")}>
              <SelectTrigger className="h-12 bg-slate-50 dark:bg-slate-800 border-none rounded-md">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-slate-400" />
                  <SelectValue placeholder="Branch or City" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={String(b.id)}>
                    {b.name} — {b.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date range */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
              Pickup &amp; Return
            </label>
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    className={cn(
                      "h-12 justify-start text-left font-medium bg-slate-50 dark:bg-slate-800 border-none rounded-md px-3",
                      !date && "text-slate-400",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-400" />
                    {date?.from ? (
                      date.to ? (
                        <>{format(date.from, "LLL dd, y")} — {format(date.to, "LLL dd, y")}</>
                      ) : (
                        format(date.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Select Dates</span>
                    )}
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
              Category
            </label>
            <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v ?? "all")}>
              <SelectTrigger className="h-12 bg-slate-50 dark:bg-slate-800 border-none rounded-md">
                <div className="flex items-center gap-2">
                  <Construction size={16} className="text-slate-400" />
                  <SelectValue placeholder="All Categories" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Construction">Construction</SelectItem>
                <SelectItem value="Logistics">Logistics</SelectItem>
                <SelectItem value="Agriculture">Agriculture</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="flex items-end">
            <Button
              onClick={() => loadAssets()}
              className="w-full h-12 rounded-md cursor-pointer bg-gradient-to-r from-orange-950 to-orange-500 text-white font-black uppercase tracking-widest text-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <Search className="mr-2 h-4 w-4" />
              Search Fleet
            </Button>
          </div>
        </div>
      </motion.section>

      {/* Active filters row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[10px] font-black uppercase tracking-tight text-slate-400">
            Price Range:
          </span>
          <Select value={selectedPriceRange} onValueChange={(v) => setSelectedPriceRange(v ?? "all")}>
            <SelectTrigger className="h-9 w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md font-bold text-xs uppercase tracking-tight shadow-sm">
              <SelectValue placeholder="Price Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs font-bold uppercase py-2">All Prices</SelectItem>
              <SelectItem value="budget" className="text-xs font-bold uppercase py-2">$500 – $1,500</SelectItem>
              <SelectItem value="medium" className="text-xs font-bold uppercase py-2">$1,500 – $3,500</SelectItem>
              <SelectItem value="heavy" className="text-xs font-bold uppercase py-2">$3,500+</SelectItem>
            </SelectContent>
          </Select>

          <Badge className="bg-orange-600/10 text-orange-600 border-none px-3 py-1.5 rounded-sm font-bold text-xs flex items-center gap-1.5">
            Available Now <CheckCircle2 size={12} />
          </Badge>

          <Button
            variant="link"
            onClick={handleClearAll}
            className="text-xs font-bold text-orange-600 hover:no-underline cursor-pointer hover:text-orange-700 p-0"
          >
            Clear All
          </Button>
        </div>

        <div className="text-xs font-medium text-slate-500">
          Showing{" "}
          <span className="font-black text-slate-900 dark:text-slate-100">
            {loading ? "…" : assets.length}
          </span>{" "}
          vehicles
        </div>
      </div>

      {/* Vehicle list */}
      <div className="space-y-5">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-16 text-center font-black uppercase tracking-widest text-slate-400">
            Loading fleet data...
          </div>
        ) : assets.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-16 text-center font-black uppercase tracking-widest text-slate-400">
            No vehicles match your filters.
          </div>
        ) : (
          assets.map((asset) => {
            const specs = (asset.specs ?? {}) as Record<string, any>;
            return (
              <FleetCard
                key={asset.id}
                id={asset.id}
                title={asset.name}
                category={asset.category}
                price={asset.priceDay.toFixed(0)}
                status={String(asset.status).replaceAll("_", " ")}
                image={`https://picsum.photos/seed/${asset.id}/900/600`}
                branch={asset.branch}
                specs={[
                  { label: "Max Reach", value: specs.maxReach ?? "N/A" },
                  { label: "Engine", value: specs.engine ?? "N/A" },
                  { label: "Fuel Type", value: specs.fuelType ?? "N/A" },
                  { label: "Power", value: specs.power ? `${specs.power} HP` : "N/A" },
                ]}
                onReserve={() => router.push(`/vehicles/${asset.id}`)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

function FleetCard({
  id, title, category, price, status, image, specs, branch, onReserve,
}: {
  id: string;
  title: string;
  category: string;
  price: string;
  status: string;
  image: string;
  specs: Spec[];
  branch: Branch | null;
  onReserve: () => void;
}) {
  const isAvailable = status.toLowerCase() === "active";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      viewport={{ once: true }}
      className="bg-white dark:bg-slate-900 group relative flex flex-col lg:flex-row overflow-hidden border border-slate-100 dark:border-slate-800 hover:shadow-lg transition-all duration-300 rounded-lg"
    >
      {/* Image */}
      <div className="lg:w-72 h-48 lg:h-auto overflow-hidden bg-slate-100 relative shrink-0">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <Badge className={`${isAvailable ? "bg-orange-600" : "bg-slate-600"} text-white border-none font-black uppercase text-[9px] rounded-sm`}>
            {status}
          </Badge>
          <Badge className="bg-slate-900/80 text-slate-200 border-none font-bold uppercase text-[9px] rounded-sm">
            {category}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2 gap-3">
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight italic group-hover:text-orange-600 transition-colors text-slate-900 dark:text-slate-100">
                {title}
              </h3>
              {branch && (
                <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500 font-medium">
                  <Building2 size={11} className="text-orange-500" />
                  <span>{branch.name}</span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span>{branch.city}</span>
                  <span className={`ml-1 w-1.5 h-1.5 rounded-full ${branch.status === "OPEN" ? "bg-green-500 animate-pulse" : "bg-slate-400"}`} />
                </div>
              )}
            </div>
            <div className="text-right shrink-0">
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rate From</div>
              <div className="text-xl font-black text-orange-600">
                ${price}<span className="text-xs text-slate-400">/day</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 mb-4">
            {specs.map((spec, i) => (
              <div key={i}>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{spec.label}</div>
                <div className="font-bold text-sm text-slate-700 dark:text-slate-300">{spec.value}</div>
              </div>
            ))}
          </div>
        </div>

        <Button
          onClick={onReserve}
          className="w-full rounded-md cursor-pointer bg-gradient-to-r from-orange-950 to-orange-500 text-white font-black uppercase tracking-widest text-xs py-5 shadow-sm hover:opacity-90 active:scale-[0.98] transition-all"
        >
          Reserve Machine <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Hover bar */}
      <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-orange-600 group-hover:w-full transition-all duration-500" />
    </motion.div>
  );
}
