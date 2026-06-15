"use client";
import React from "react";
import {
  Tractor, Fuel, Clock, MapPin,
  Settings2, Activity, Zap,
  Wrench, Calendar, Trash2, ArrowRightLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AssetCardProps {
  asset: {
    id: string;
    name: string;
    category: string;
    status: string;
    fuel: number;
    hours: number;
    health: number;
    location: string;
    priceDay: number;
    lastUpdated: Date | string;
    specs: Record<string, unknown> | null;
    operator?: { id: number; name: string; badgeId?: string } | null;
  };
  role?: string;
  onDelete?: () => void;
  onReassign?: () => void;
  onSetMaintenance?: () => void;
}

function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value as string);
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function AssetCard({ asset, role, onDelete, onReassign, onSetMaintenance }: AssetCardProps) {
  const specs = (asset.specs ?? {}) as Record<string, unknown>;
  const operatorName = asset.operator?.name ?? null;

  const lastMaintenance = specs.lastMaintenance as string | undefined;
  const nextMaintenance = specs.nextMaintenance as string | undefined;

  const lastMaintenanceLabel = lastMaintenance
    ? formatDate(lastMaintenance)
    : `${formatDate(asset.lastUpdated)} (Reg.)`;

  const isPrivileged = role === "ADMIN" || role === "MANAGER";
  const hasActions = onDelete || onReassign || (isPrivileged && onSetMaintenance);

  const buttonCount = [onDelete, onReassign, isPrivileged && onSetMaintenance].filter(Boolean).length;

  return (
    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden flex flex-col h-full hover:shadow-md transition-all">

      {/* HEADER */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-white dark:bg-slate-800 text-[9px] font-black uppercase tracking-tighter">
                {asset.category}
              </Badge>
              <StatusBadge status={asset.status} />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-tight mt-1">
              {asset.name}
            </h3>
            <p className="text-[10px] font-mono font-bold text-orange-600 flex items-center gap-1">
              <Zap size={10} fill="currentColor" /> SERIAL: {asset.id}
            </p>
          </div>
          <button className="text-slate-300 hover:text-orange-600 transition-colors">
            <Settings2 size={18} />
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="p-5 flex-1 space-y-6">
        {/* Gauges */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <p className="text-[9px] font-black text-slate-400 uppercase flex items-center gap-1">
              <Fuel size={12} className="text-orange-600" /> Fuel Level
            </p>
            <div className="flex items-center gap-2">
              <Progress value={asset.fuel} className="h-2 flex-1 bg-slate-100 dark:bg-slate-800" />
              <span className="text-xs font-black w-8">{asset.fuel}%</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-[9px] font-black text-slate-400 uppercase flex items-center gap-1">
              <Activity size={12} className="text-green-500" /> Mech. Health
            </p>
            <div className="flex items-center gap-2">
              <Progress value={asset.health} className="h-2 flex-1 bg-slate-100 dark:bg-slate-800" />
              <span className="text-xs font-black w-8">{asset.health}%</span>
            </div>
          </div>
        </div>

        {/* Spec Grid */}
        <div className="grid grid-cols-2 gap-y-3 gap-x-6 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
          <div className="space-y-0.5">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Engine</p>
            <p className="text-[11px] font-bold truncate">{(specs.engine as string) ?? "—"}</p>
          </div>
          <div className="space-y-0.5 text-right">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Power Output</p>
            <p className="text-[11px] font-bold">{(specs.power as string) ?? "—"}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Op. Weight</p>
            <p className="text-[11px] font-bold">{(specs.weight as string) ?? "—"}</p>
          </div>
          <div className="space-y-0.5 text-right">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Current Operator</p>
            <p className={cn("text-[11px] font-bold", operatorName ? "text-orange-600 underline underline-offset-2" : "text-slate-400 italic")}>
              {operatorName ?? "Not Assigned Yet"}
            </p>
          </div>
        </div>

        {/* Maintenance */}
        <div className="flex justify-between items-center text-[10px] px-1">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Wrench size={12} />
            <span className="font-bold uppercase tracking-tight">Last: {lastMaintenanceLabel}</span>
          </div>
          {nextMaintenance && (
            <div className="flex items-center gap-1.5 text-orange-600">
              <Calendar size={12} />
              <span className="font-black uppercase tracking-tight">Next: {formatDate(nextMaintenance)}</span>
            </div>
          )}
        </div>
      </div>

      {/* DEPLOYMENT FOOTER */}
      <div className="mt-auto px-5 py-4 bg-slate-900 text-white flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Current Location</span>
          <span className="text-xs font-bold flex items-center gap-1">
            <MapPin size={12} className="text-orange-500" /> {asset.location}
          </span>
        </div>
        <div className="text-right flex flex-col border-l border-slate-700 pl-4">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Engine Hours</span>
          <span className="text-xs font-black flex items-center justify-end gap-1">
            <Clock size={12} className="text-orange-500" /> {asset.hours.toLocaleString()}h
          </span>
        </div>
      </div>

      {/* ACTION BAR */}
      {hasActions && (
        <div className={cn("grid border-t border-slate-100 dark:border-slate-800", {
          "grid-cols-2": buttonCount === 2,
          "grid-cols-3": buttonCount === 3,
          "grid-cols-1": buttonCount === 1,
        })}>
          {onDelete && (
            <Button
              variant="ghost"
              onClick={onDelete}
              className="rounded-none cursor-pointer h-10 text-[10px] font-black uppercase hover:text-white hover:bg-red-700 tracking-widest border-r border-slate-100 dark:border-slate-800"
            >
              <Trash2 size={13} /> Delete
            </Button>
          )}
          {onReassign && (
            <Button
              variant="ghost"
              onClick={onReassign}
              className={cn(
                "rounded-none cursor-pointer h-10 text-[10px] font-black uppercase tracking-widest text-amber-500 hover:text-white hover:bg-amber-600",
                isPrivileged && onSetMaintenance ? "border-r border-slate-100 dark:border-slate-800" : ""
              )}
            >
              <ArrowRightLeft size={13} /> Reassign
            </Button>
          )}
          {isPrivileged && onSetMaintenance && (
            <Button
              variant="ghost"
              onClick={onSetMaintenance}
              className="rounded-none cursor-pointer h-10 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-white hover:bg-blue-700"
            >
              <Wrench size={13} /> Maint.
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-500 border-green-500/20",
    Active: "bg-green-500/10 text-green-500 border-green-500/20",
    MAINTENANCE: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    Maintenance: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    "Out of Service": "bg-red-500/10 text-red-500 border-red-500/20",
    OUT_OF_SERVICE: "bg-red-500/10 text-red-500 border-red-500/20",
    STANDBY: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    Standby: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  };

  return (
    <Badge variant="outline" className={cn("text-[9px] font-black uppercase px-2 py-0", colors[status] ?? "bg-slate-100 text-slate-500")}>
      <span className={cn("h-1 w-1 rounded-full mr-1", status === "Active" || status === "ACTIVE" ? "animate-pulse bg-current" : "bg-current")} />
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
