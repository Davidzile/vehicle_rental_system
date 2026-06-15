"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import NavBar from "@/components/NavBar";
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
import { Separator } from "@/components/ui/separator";
import {
  Search,
  MapPin,
  Calendar as CalendarIcon,
  Construction,
  CheckCircle2,
  ArrowRight,
  Building2,
} from "lucide-react";
import { motion } from "framer-motion";
import Location from "@/components/Location";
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

export default function Page() {
  const router = useRouter();

  const handleChooseVehicle = async (assetId: string) => {
    const session = await authClient.getSession();
    if (!session?.data?.user) {
      router.push(`/auth/register?redirect=/vehicles/${assetId}`);
      return;
    }
    router.push(`/vehicles/${assetId}`);
  };

  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 7),
  });

  // Filter state
  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>("all");

  // Data
  const [branches, setBranches] = useState<Branch[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  // Load branches once on mount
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
        console.error("fetchAssetsAction error", e);
      } finally {
        setLoading(false);
      }
    },
    [selectedBranchId, selectedCategory, selectedPriceRange, date],
  );

  // Initial load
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
    <div>
      <NavBar />

      <div className="min-h-screen flex flex-wrap bg-slate-50 dark:bg-slate-950 font-sans">
        <div className="container flex lg:w-2/3 mx-auto px-2 py-8 w-full">
          <div className="w-full">
            <div className="max-w-screen-2xl mx-auto px-6 py-8 space-y-12">
              {/* ── Fleet Finder ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-r-lg shadow-sm border-l-4 border-amber-600"
              >
                <h2 className="text-2xl font-black tracking-tight mb-6 uppercase italic">
                  Fleet Finder
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Location / Branch */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                      Location
                    </label>
                    <Select
                      value={selectedBranchId}
                      onValueChange={(v) => setSelectedBranchId(v ?? "all")}
                    >
                      <SelectTrigger className="h-12 bg-zinc-50 border-none border-b-2 border-transparent focus:ring-orange-600 rounded-none transition-all">
                        <div className="flex items-center gap-2">
                          <MapPin size={18} className="text-muted-foreground" />
                          <SelectValue placeholder="Branch or City" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Locations</SelectItem>
                        {branches.map((b) => (
                          <SelectItem key={b.id} value={String(b.id)}>
                            {b.name}-{b.city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Pickup & Return */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                      Pickup &amp; Return
                    </label>
                    <Popover>
                      <PopoverTrigger
                        render={
                          <Button
                            id="date"
                            variant="outline"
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
                      />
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

                  {/* Category */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                      Category
                    </label>
                    <Select
                      value={selectedCategory}
                      onValueChange={(v) => setSelectedCategory(v ?? "all")}
                    >
                      <SelectTrigger className="h-12 bg-zinc-50 border-none border-b-2 border-transparent focus:ring-orange-600 rounded-none transition-all">
                        <div className="flex items-center gap-2">
                          <Construction
                            size={18}
                            className="text-muted-foreground"
                          />
                          <SelectValue placeholder="All Categories" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="Construction">
                          Construction
                        </SelectItem>
                        <SelectItem value="Logistics">Logistics</SelectItem>
                        <SelectItem value="Agriculture">Agriculture</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Search button */}
                  <div className="flex items-end">
                    <Button
                      onClick={() => loadAssets()}
                      className="w-full rounded-md cursor-pointer h-12 bg-linear-to-r from-amber-950 to-amber-500 text-white font-black uppercase tracking-widest text-xs hover:opacity-90 active:scale-95 transition-all"
                    >
                      <Search className="mr-2 h-4 w-4" />
                      Update Results
                    </Button>
                  </div>
                </div>
              </motion.section>

              {/* ── Active Filters Row ── */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground mr-1">
                    Price Range:
                  </span>

                  <Select
                    value={selectedPriceRange}
                    onValueChange={(v) => setSelectedPriceRange(v ?? "all")}
                  >
                    <SelectTrigger className="h-9 w-45 bg-white dark:bg-slate-900 border-none border-b-2 border-transparent focus:border-orange-600 focus:ring-0 cursor-pointer rounded-sm font-bold text-xs uppercase tracking-tight shadow-sm transition-all hover:bg-zinc-50">
                      <SelectValue placeholder="Price Range" />
                    </SelectTrigger>
                    <SelectContent className="rounded-md border-2 border-zinc-100 dark:border-slate-800">
                      <SelectItem
                        value="all"
                        className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                      >
                        All Prices
                      </SelectItem>
                      <SelectItem
                        value="budget"
                        className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                      >
                        $500 – $1,500
                      </SelectItem>
                      <SelectItem
                        value="medium"
                        className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                      >
                        $1,500 – $3,500
                      </SelectItem>
                      <SelectItem
                        value="heavy"
                        className="text-xs font-bold uppercase py-3 focus:bg-orange-50 focus:text-orange-600"
                      >
                        $3,500+
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  <Badge className="bg-orange-600/10 text-orange-600 border-none px-3 py-1.5 rounded-sm font-bold text-xs flex items-center gap-2">
                    Available Now
                    <CheckCircle2 size={14} />
                  </Badge>

                  <Button
                    variant="link"
                    onClick={handleClearAll}
                    className="text-xs font-bold text-orange-600 hover:no-underline cursor-pointer hover:text-orange-700"
                  >
                    Clear All
                  </Button>
                </div>

                <div className="text-xs font-medium text-muted-foreground">
                  Showing{" "}
                  <span className="font-black text-foreground">
                    {loading ? "..." : assets.length}
                  </span>{" "}
                  vehicles
                </div>
              </motion.div>

              {/* ── Vehicle List ── */}
              <div className="space-y-6">
                {loading ? (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-16 text-center font-black uppercase tracking-widest text-slate-500">
                    Loading fleet data...
                  </div>
                ) : assets.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-16 text-center font-black uppercase tracking-widest text-slate-500">
                    No vehicles match your filters.
                  </div>
                ) : (
                  assets.map((asset) => {
                    const specs = (asset.specs ?? {}) as Record<string, any>;
                    return (
                      <VehicleCard
                        key={asset.id}
                        id={asset.id}
                        title={asset.name}
                        category={asset.category}
                        price={asset.priceDay.toFixed(0)}
                        status={String(asset.status).replaceAll("_", " ")}
                        image={`https://picsum.photos/seed/${asset.id}/900/600`}
                        branch={asset.branch}
                        specs={[
                          {
                            label: "Max Reach",
                            value: specs.maxReach ?? "N/A",
                          },
                          { label: "Engine", value: specs.engine ?? "N/A" },
                          {
                            label: "Fuel Type",
                            value: specs.fuelType ?? "N/A",
                          },
                          {
                            label: "Power",
                            value: specs.power ? `${specs.power} HP` : "N/A",
                          },
                        ]}
                        onChoose={() => handleChooseVehicle(asset.id)}
                        onSpecs={() => handleChooseVehicle(asset.id)}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Branch Locations sidebar */}
        <div className="container lg:w-1/3 w-full mx-auto px-2 pb-4">
          <Location />
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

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
        className={`w-8 h-8 rounded flex items-center justify-center font-bold text-sm ${
          active ? "bg-orange-600 text-white" : "bg-slate-200 text-slate-500"
        }`}
      >
        {number}
      </span>
      <span
        className={`font-bold tracking-tight uppercase text-sm ${
          active ? "text-orange-600" : "text-slate-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function VehicleCard({
  id,
  title,
  category,
  price,
  status,
  image,
  specs,
  branch,
  onChoose,
  onSpecs,
}: {
  id: string;
  title: string;
  category: string;
  price: string;
  status: string;
  image: string;
  specs: Spec[];
  branch: Branch | null;
  onChoose: () => void;
  onSpecs: () => void;
}) {
  const isAvailable = status.toLowerCase() === "active";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true }}
      className="bg-white dark:bg-slate-900 group relative flex flex-col lg:flex-row overflow-hidden border border-zinc-100 dark:border-slate-800 hover:shadow-xl transition-all duration-300"
    >
      {/* Image */}
      <div className="lg:w-80 h-56 lg:h-auto overflow-hidden bg-zinc-100 relative">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <Badge
            className={`${
              isAvailable ? "bg-orange-600" : "bg-zinc-600"
            } text-white border-none font-black uppercase text-[10px] rounded-sm`}
          >
            {status}
          </Badge>
          <Badge className="bg-zinc-900/80 text-zinc-200 border-none font-bold uppercase text-[10px] rounded-sm">
            {category}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2 gap-4">
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight italic group-hover:text-orange-600 transition-colors">
                {title}
              </h3>
              {branch && (
                <div className="flex items-center gap-1.5 mt-1 text-[11px] text-muted-foreground font-medium">
                  <Building2 size={12} className="text-orange-500" />
                  <span>{branch.name}</span>
                  <span className="text-zinc-300 dark:text-slate-600">·</span>
                  <span>{branch.city}</span>
                  <span
                    className={`ml-1 w-1.5 h-1.5 rounded-full ${
                      branch.status === "OPEN"
                        ? "bg-green-500 animate-pulse"
                        : "bg-zinc-400"
                    }`}
                  />
                </div>
              )}
            </div>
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
            {specs.map((spec, i) => (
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
          <Button
            onClick={onChoose}
            className="flex-1 bg-linear-to-r cursor-pointer rounded-md from-orange-950 to-amber-500 text-white font-black uppercase tracking-widest text-xs py-6 shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Choose Vehicle <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={onSpecs}
            className="px-6 h-12 border-2 rounded-md font-bold uppercase tracking-widest text-[10px] hover:bg-zinc-50 cursor-pointer"
          >
            Full Specs
          </Button>
        </div>
      </div>

      {/* Hover bar */}
      <div className="absolute bottom-0 left-0 w-0 h-1 bg-orange-600 group-hover:w-full transition-all duration-500" />
    </motion.div>
  );
}
