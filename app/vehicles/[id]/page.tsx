"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { motion } from "framer-motion";
import {
  Maximize2,
  Activity,
  Info,
  ShieldCheck,
  Truck,
  Clock,
  ChevronRight,
  Verified,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DateRangePicker } from "@/components/DateRangePicker";
import NavBar from "@/components/NavBar";
import { fetchAssetByIdAction } from "@/app/actions/assets";

export default function EquipmentDetail() {
  const params = useParams();
  const router = useRouter();
  type Asset = {
    id: string;
    name: string;
    category?: string;
    status?: string;
    specs?: any;
    priceDay?: number;
  };

  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchAssetByIdAction(params.id as string);
        setAsset(result);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [params?.id]);

  if (loading && !asset) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center font-black uppercase tracking-widest text-slate-500">
          Loading vehicle details...
        </div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center font-black uppercase tracking-widest text-red-600">
          Vehicle not found.
        </div>
      </div>
    );
  }

  const specs = asset.specs ?? {};
  const dailyRate = asset.priceDay ?? 850;
  const subtotal = dailyRate * 5;

  const handleReserve = async () => {
    const session = await authClient.getSession();
    if (!session?.data?.user) {
      router.push(`/auth/register?redirect=/vehicles/${asset.id}`);
      return;
    }
    router.push(`/booking?vehicleId=${asset.id}`);
  };

  return (
    <div>
      <NavBar />
      <div className="max-w-screen-2xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row font-mono justify-between items-start gap-4 mb-10">
          <div>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ amount: 0.4, once: false }}
              transition={{ duration: 2 }}
              className="text-5xl md:text-6xl font-black tracking-tighter uppercase leading-none text-zinc-900 dark:text-white"
            >
              {asset.name}
            </motion.h1>

            <p className="text-xl text-orange-600 font-bold tracking-tight mt-2 ">
              {asset.category ?? "Heavy Equipment"}
            </p>
          </div>
          <div className="flex gap-3 mr-6">
            <Badge className="bg-orange-600 hover:bg-orange-600 text-white rounded-none px-5 py-3 font-black uppercase tracking-widest text-sm">
              {String(asset.status).replaceAll("_", " ")}
            </Badge>
            <Badge
              variant="outline"
              className="rounded-none px-5 py-3 font-black uppercase tracking-widest text-sm border-zinc-300"
            >
              ID: {asset.id}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Visuals & Specs */}
          <div className="lg:col-span-8 space-y-12">
            {/* High-Res Gallery */}
            <section className="space-y-4">
              <motion.div
                whileHover="hover"
                className="relative group cursor-zoom-in overflow-hidden rounded-md border-2 border-zinc-400"
              >
                <AspectRatio ratio={3 / 2}>
                  <img
                    src={`https://picsum.photos/seed/${asset.id}/1200/800`}
                    alt={asset.name}
                    className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  />
                </AspectRatio>
                <motion.div
                  variants={{ hover: { opacity: 1 } }}
                  initial={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center"
                >
                  <div className="flex items-center gap-2 text-white font-black uppercase tracking-[0.2em] text-sm">
                    <Maximize2 size={20} className="text-orange-500" />
                    View High-Res 4K Details
                  </div>
                </motion.div>
              </motion.div>

              <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-lg overflow-hidden border-2 border-transparent hover:border-orange-600 transition-all cursor-pointer"
                  >
                    <AspectRatio ratio={1 / 1}>
                      <img
                        src={`https://picsum.photos/seed/${asset.id}-${i}/400/400`}
                        className="object-cover w-full h-full"
                        alt={`${asset.name} gallery ${i}`}
                      />
                    </AspectRatio>
                  </div>
                ))}
                <div className="relative rounded-lg overflow-hidden cursor-pointer">
                  <AspectRatio ratio={1 / 1}>
                    <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center text-white">
                      <span className="text-2xl font-black">+12</span>
                      <span className="text-[10px] uppercase font-bold tracking-widest">
                        Photos
                      </span>
                    </div>
                  </AspectRatio>
                </div>
              </div>
            </section>

            {/* Technical Specifications */}
            <section>
              <h2 className="text-2xl font-black uppercase tracking-tight mb-8 flex items-center gap-3">
                <Activity className="text-orange-600" />
                Technical Specifications
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-px font-mono bg-zinc-200 dark:bg-zinc-800 rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <SpecBox
                  label="Operating Weight"
                  value={specs.weight ?? "N/A"}
                  subValue={specs.weightUnit ?? "kg"}
                />
                <SpecBox
                  label="Bucket Capacity"
                  value={specs.bucketCapacity ?? "N/A"}
                  subValue={specs.bucketUnit ?? "m³"}
                />
                <SpecBox label="Engine Model" value={specs.engine ?? "N/A"} />
                <SpecBox
                  label="Max Digging Depth"
                  value={specs.maxDepth ?? "N/A"}
                />
                <SpecBox
                  label="Net Power"
                  value={specs.power ?? "N/A"}
                  subValue={specs.powerUnit ?? "HP"}
                />
                <SpecBox
                  label="Swing Speed"
                  value={specs.swingSpeed ?? "N/A"}
                />
              </div>
            </section>

            {/* Pricing Architecture */}
            <Card className="bg-zinc-50 dark:bg-zinc-900 border-none border-l-4 border-l-orange-600 rounded-sm shadow-sm">
              <CardContent className="p-8">
                <h3 className="text-xl font-black uppercase tracking-tight mb-6">
                  Rental Pricing Architecture
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 font-mono gap-8 ">
                  <PriceItem
                    label="Base Daily Rate"
                    price={dailyRate.toFixed(2)}
                    unit="/ day"
                  />
                  <PriceItem
                    label="Operator Add-on"
                    price={(specs.operatorRate ?? 320).toFixed(2)}
                    unit="/ Day"
                  />
                  <PriceItem
                    label="Overtime Policy"
                    price="1.5x"
                    unit="Base / Hr"
                  />
                </div>
                <Separator className="my-6 bg-zinc-200" />
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  <Info size={14} className="text-orange-600" />
                  Rates exclude transport logistics calculated at checkout.
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Booking Widget */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ amount: 0.4, once: false }}
              transition={{ duration: 2 }}
              className="sticky top-28 space-y-6"
            >
              <Card className="shadow-2xl border-zinc-100 rounded-md dark:border-zinc-800">
                <CardContent className="p-8">
                  <h2 className="text-2xl font-black uppercase tracking-tight mb-8">
                    Secure Booking
                  </h2>
                  <form className="space-y-8">
                    {/* Reuse our DateRangePicker */}
                    <DateRangePicker />

                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest text-zinc-500">
                        <span>Subtotal (5 Days)</span>
                        <span className="text-zinc-900 dark:text-white">
                          ${subtotal.toFixed(2)}
                        </span>
                      </div>
                      <Button
                        onClick={handleReserve}
                        className="w-full h-14 cursor-pointer bg-linear-to-r from-orange-950 to-orange-500 hover:scale-95 text-white font-black uppercase rounded-lg tracking-[0.2em] shadow-lg transition-transform active:scale-95 flex items-center gap-4"
                      >
                        Reserve Machine <ChevronRight className="ml-2" />
                      </Button>
                    </div>
                  </form>

                  <div className="mt-8 grid grid-cols-2 gap-4">
                    <TrustIcon
                      icon={<ShieldCheck size={16} />}
                      text="Tier-1 Safety"
                    />
                    <TrustIcon
                      icon={<Truck size={16} />}
                      text="Rapid Dispatch"
                    />
                    <TrustIcon icon={<Clock size={16} />} text="24/7 Support" />
                    <TrustIcon
                      icon={<Verified size={16} />}
                      text="Full Insurance Included"
                    />
                    <TrustIcon
                      icon={<Wrench size={16} />}
                      text="Maintenance Certified"
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpecBox({ label, value, subValue }: { label: string; value: string | number; subValue?: string }) {
  return (
    <div className="bg-white dark:bg-zinc-900 p-6 hover:bg-zinc-50 transition-colors">
      <p className="text-[10px] uppercase tracking-[0.2em] font-black text-zinc-400 mb-1">
        {label}
      </p>
      <p className="text-2xl font-black text-zinc-900 dark:text-white">
        {value}{" "}
        {subValue && (
          <span className="text-xs font-bold text-zinc-400 ml-1">
            {subValue}
          </span>
        )}
      </p>
    </div>
  );
}

function PriceItem({ label, price, unit }: { label: string; price: string; unit: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase font-black text-zinc-500 mb-2">
        {label}
      </p>
      <p className="text-2xl font-black text-zinc-900 dark:text-white">
        {price.includes("x") ? "" : "$"}
        {price}{" "}
        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">
          {unit}
        </span>
      </p>
    </div>
  );
}

function TrustIcon({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">
      <span className="text-orange-600">{icon}</span>
      {text}
    </div>
  );
}
