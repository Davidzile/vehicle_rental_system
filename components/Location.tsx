"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Map, Navigation, ExternalLink, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fetchBranchesAction } from "@/app/actions/branches";

type Branch = {
  id: number;
  name: string;
  address: string;
  city: string;
  status: string;
  hours: string;
  lat?: number | null;
  lng?: number | null;
};

// Default center (Dar es Salaam)
const DEFAULT_LAT = -6.7924;
const DEFAULT_LNG = 39.2083;

function buildMapUrl(branch: Branch | null): string {
  const lat = branch?.lat ?? DEFAULT_LAT;
  const lng = branch?.lng ?? DEFAULT_LNG;
  const delta = 0.02;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta},${lat - delta},${lng + delta},${lat + delta}&layer=mapnik&marker=${lat},${lng}`;
}

function buildGoogleUrl(branch: Branch): string {
  const q = encodeURIComponent(`${branch.name}, ${branch.address}, ${branch.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export default function Location() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeBranch, setActiveBranch] = useState<Branch | null>(null);
  const [mapKey, setMapKey] = useState(0); // force iframe reload on branch change

  useEffect(() => {
    fetchBranchesAction()
      .then((data) => {
        const b = data as Branch[];
        setBranches(b);
        if (b.length > 0) setActiveBranch(b[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (branch: Branch) => {
    setActiveBranch(branch);
    setMapKey((k) => k + 1);
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 px-4 sm:px-8 flex flex-col gap-5 border-l border-slate-200 dark:border-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between pt-8">
        <h2 className="text-lg font-black uppercase tracking-tight italic text-slate-900 dark:text-slate-100">
          Branch Locations
        </h2>
        <Map className="text-orange-600 h-5 w-5" />
      </div>

      {/* Map */}
      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
        <div className="relative h-64 bg-slate-200 dark:bg-slate-800">
          {activeBranch ? (
            <iframe
              key={mapKey}
              src={buildMapUrl(activeBranch)}
              width="100%"
              height="100%"
              className="w-full h-full border-0"
              loading="lazy"
              title={activeBranch.name}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <MapPin className="text-slate-400" size={32} />
            </div>
          )}
        </div>

        {/* Map footer */}
        {activeBranch && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-[9px] font-black text-orange-600 tracking-widest uppercase">
                {activeBranch.status === "OPEN" ? "● Open Now" : "● Closed"}
              </p>
              <p className="font-black text-xs uppercase text-slate-900 dark:text-slate-100">
                {activeBranch.name}
              </p>
            </div>
            <a
              href={buildGoogleUrl(activeBranch)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[10px] font-black uppercase text-orange-600 hover:text-orange-700 transition-colors"
            >
              Directions <ExternalLink size={10} />
            </a>
          </div>
        )}
      </div>

      {/* Branch list */}
      <div className="flex-1 overflow-y-auto space-y-2 pb-4 pr-1 max-h-[500px]">
        {loading ? (
          <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 py-4">
            Loading locations...
          </div>
        ) : (
          branches.map((branch) => {
            const isOpen = branch.status === "OPEN";
            const isActive = activeBranch?.id === branch.id;
            return (
              <motion.div
                key={branch.id}
                whileHover={{ x: 4 }}
                onClick={() => handleSelect(branch)}
                className={`p-4 border-l-4 transition-all cursor-pointer shadow-sm rounded-r-lg ${
                  isActive
                    ? "border-orange-600 bg-orange-50 dark:bg-orange-900/20 shadow-md"
                    : isOpen
                    ? "border-orange-300 dark:border-orange-800 bg-white dark:bg-slate-900 hover:border-orange-500"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className={`font-black text-sm uppercase mb-0.5 flex items-center gap-1.5 ${isActive ? "text-orange-600" : "text-slate-900 dark:text-slate-100"}`}>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-orange-600 shrink-0" />}
                      {branch.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium truncate">{branch.address}</p>
                    <p className="text-[11px] text-slate-400 font-medium">{branch.city}</p>
                  </div>
                  <Navigation className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${isActive ? "text-orange-600" : "text-slate-300"}`} />
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-green-500 animate-pulse" : "bg-slate-400"}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isOpen ? "text-green-600" : "text-slate-500"}`}>
                      {isOpen ? "Open Now" : "Closed"}
                    </span>
                  </div>
                  <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-500 border-none text-[9px] font-bold rounded-sm">
                    {branch.hours}
                  </Badge>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
