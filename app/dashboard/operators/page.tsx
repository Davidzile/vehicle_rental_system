"use client";
import React, { useEffect, useState, useTransition, useMemo, useCallback } from "react";
import {
  Save, CheckSquare, Droplet, Fuel, Lightbulb, LucideToolbox,
  AlertTriangle, Camera, Gauge, Tractor, ChevronDown, Zap,
  Wind, Shield, Sun, Package, Activity, Eye, Search, X,
  CalendarDays, Filter, ClipboardList, AlertCircle, CheckCircle2,
  MapPin, Clock, Wrench, FileText, ToggleLeft, ToggleRight, DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { fetchAssetsAction } from "@/app/actions/assets";
import { getMyOperatorAction, updateMyStatusAction } from "@/app/actions/operators";
import { saveInspectionAction, fetchInspectionsAction } from "@/app/actions/inspections";
import { getSessionUserAction } from "@/app/actions/auth";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

/* ─────────────────────── SHARED CONSTANTS ─────────────────────── */

type Condition = "GOOD" | "FAIR" | "POOR" | "FAILED";

const CONDITION_CONFIG: Record<Condition, { label: string; active: string; text: string; pill: string }> = {
  GOOD:   { label: "Good",   active: "bg-green-500 text-white border-green-500",   text: "text-green-700",  pill: "bg-green-100 text-green-700 border-green-200" },
  FAIR:   { label: "Fair",   active: "bg-yellow-400 text-white border-yellow-400", text: "text-yellow-700", pill: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  POOR:   { label: "Poor",   active: "bg-orange-500 text-white border-orange-500", text: "text-orange-700", pill: "bg-orange-100 text-orange-700 border-orange-200" },
  FAILED: { label: "Failed", active: "bg-red-600 text-white border-red-600",       text: "text-red-700",   pill: "bg-red-100 text-red-700 border-red-200" },
};

const CONDITIONS: Condition[] = ["GOOD", "FAIR", "POOR", "FAILED"];
const CONDITION_SCORES: Record<Condition, number> = { GOOD: 100, FAIR: 70, POOR: 35, FAILED: 0 };

const CHECKLIST_ITEMS = [
  { id: "engine",      label: "Engine condition & performance",          icon: <Gauge size={16} /> },
  { id: "hydraulic",   label: "Hydraulic system integrity",              icon: <Droplet size={16} /> },
  { id: "oilLevel",    label: "Oil level & quality",                     icon: <Fuel size={16} /> },
  { id: "cooling",     label: "Cooling system (coolant, radiator)",      icon: <Wind size={16} /> },
  { id: "fuelSystem",  label: "Fuel system & filter condition",          icon: <Fuel size={16} /> },
  { id: "tires",       label: "Tires / Tracks wear & pressure",          icon: <LucideToolbox size={16} /> },
  { id: "brakes",      label: "Brakes & emergency stopping system",      icon: <Shield size={16} /> },
  { id: "lighting",    label: "External & cab lighting",                 icon: <Lightbulb size={16} /> },
  { id: "electrical",  label: "Electrical systems & battery",            icon: <Zap size={16} /> },
  { id: "attachments", label: "Attachments & implement condition",       icon: <Package size={16} /> },
  { id: "safety",      label: "Safety equipment (extinguisher, harness)", icon: <Shield size={16} /> },
  { id: "cab",         label: "Cab cleanliness, visibility & controls",  icon: <Sun size={16} /> },
];

const ITEM_LABEL: Record<string, string> = Object.fromEntries(CHECKLIST_ITEMS.map((i) => [i.id, i.label]));

/* ─────────────────────── URGENCY HELPER ─────────────────────── */

function getUrgency(score: number | null, status: string): "EMERGENCY" | "WARNING" | "NORMAL" {
  if (status === "FAILED" || (score !== null && score < 40)) return "EMERGENCY";
  if (score !== null && score < 70) return "WARNING";
  return "NORMAL";
}

const URGENCY_CONFIG = {
  EMERGENCY: { label: "Emergency", cls: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500 animate-pulse" },
  WARNING:   { label: "Warning",   cls: "bg-yellow-100 text-yellow-700 border-yellow-200", dot: "bg-yellow-500" },
  NORMAL:    { label: "Normal",    cls: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
};

/* ─────────────────────── INSPECTION DETAIL MODAL ─────────────────────── */

function InspectionDetailModal({ log, open, onClose }: { log: any; open: boolean; onClose: () => void }) {
  if (!log) return null;
  const score = log.healthScore as number | null;
  const checklist = (log.checklistData ?? {}) as Record<string, string>;
  const urgency = getUrgency(score, log.status);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto border-t-8 border-slate-900">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-slate-100 rounded-lg shrink-0">
              <ClipboardList className="text-slate-900" size={20} />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-black uppercase tracking-tighter leading-tight">
                Inspection Report
              </DialogTitle>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
                {log.asset?.name} · {format(new Date(log.createdAt), "MMM d, yyyy HH:mm")}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          {/* Summary banner */}
          <div className={cn(
            "flex items-center justify-between p-4 rounded-xl border",
            urgency === "EMERGENCY" ? "bg-red-50 border-red-200" :
            urgency === "WARNING" ? "bg-yellow-50 border-yellow-200" : "bg-green-50 border-green-200"
          )}>
            <div className="flex items-center gap-3">
              <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", urgency === "EMERGENCY" ? "bg-red-100" : urgency === "WARNING" ? "bg-yellow-100" : "bg-green-100")}>
                {urgency === "EMERGENCY" ? <AlertCircle className="text-red-600" size={22} /> :
                 urgency === "WARNING"   ? <AlertTriangle className="text-yellow-600" size={22} /> :
                 <CheckCircle2 className="text-green-600" size={22} />}
              </div>
              <div>
                <p className="font-black text-lg uppercase tracking-tight">{log.status}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={cn("w-1.5 h-1.5 rounded-full", URGENCY_CONFIG[urgency].dot)} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    {URGENCY_CONFIG[urgency].label}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Health Score</p>
              <p className={cn("text-4xl font-black", score !== null && score >= 70 ? "text-green-600" : score !== null && score >= 40 ? "text-orange-500" : "text-red-600")}>
                {score !== null ? `${score}%` : "—"}
              </p>
            </div>
          </div>

          {/* Asset & operator info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Asset</p>
              <p className="font-black text-sm uppercase">{log.asset?.name}</p>
              <p className="text-[10px] text-slate-400 font-medium">{log.asset?.category} · {log.asset?.location}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Operator</p>
              <p className="font-black text-sm uppercase">{log.operator?.name}</p>
              <p className="text-[10px] font-mono text-orange-600 font-bold">{log.operator?.badgeId}</p>
            </div>
          </div>

          {/* Telemetry readings */}
          {(log.fuelReading != null || log.hoursReading != null || log.locationReading) && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">End-of-Day Readings</p>
              <div className="grid grid-cols-3 gap-2">
                {log.fuelReading != null && (
                  <div className="p-3 bg-orange-50 rounded-lg text-center border border-orange-100">
                    <p className="text-[9px] font-black uppercase text-orange-400 mb-0.5">Fuel</p>
                    <p className="font-black text-orange-700">{log.fuelReading}%</p>
                  </div>
                )}
                {log.hoursReading != null && (
                  <div className="p-3 bg-slate-50 rounded-lg text-center border border-slate-200">
                    <p className="text-[9px] font-black uppercase text-slate-400 mb-0.5">Hours</p>
                    <p className="font-black">{log.hoursReading}h</p>
                  </div>
                )}
                {log.locationReading && (
                  <div className="p-3 bg-slate-50 rounded-lg text-center border border-slate-200 col-span-1">
                    <p className="text-[9px] font-black uppercase text-slate-400 mb-0.5">Location</p>
                    <p className="font-bold text-xs truncate">{log.locationReading}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Checklist */}
          {Object.keys(checklist).length > 0 && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Inspection Checklist</p>
              <div className="space-y-1.5">
                {CHECKLIST_ITEMS.map((item) => {
                  const cond = checklist[item.id] as Condition | undefined;
                  if (!cond) return null;
                  return (
                    <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-slate-400 shrink-0">{item.icon}</span>
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-tight truncate">{item.label}</span>
                      </div>
                      <Badge className={cn("text-[9px] font-black uppercase tracking-wider shrink-0 border", CONDITION_CONFIG[cond]?.pill)}>
                        {cond}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Damage notes */}
          {log.damageNotes && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1">
                <FileText size={12} /> Observation Log
              </p>
              <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-lg">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{log.damageNotes}</p>
              </div>
            </div>
          )}

          {/* Evidence photo */}
          {log.evidenceUrl && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1">
                <Camera size={12} /> Visual Evidence
              </p>
              <img
                src={log.evidenceUrl}
                alt="Inspection evidence"
                className="w-full max-h-64 object-cover rounded-lg border border-slate-200"
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ─────────────────────── ADMIN / MANAGER VIEW ─────────────────────── */

const PAGE_SIZE = 10;
const URGENCY_FILTERS = ["ALL", "EMERGENCY", "WARNING", "NORMAL"] as const;
type UrgencyFilter = typeof URGENCY_FILTERS[number];

function AdminInspectionView() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>("ALL");
  const [viewLog, setViewLog] = useState<any | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    fetchInspectionsAction()
      .then((data) => setLogs(data as any[]))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let result = logs;

    if (dateFilter) {
      const d = new Date(dateFilter);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      result = result.filter((l) => {
        const t = new Date(l.createdAt);
        return t >= d && t < next;
      });
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.asset?.name?.toLowerCase().includes(q) ||
          l.asset?.category?.toLowerCase().includes(q) ||
          l.operator?.name?.toLowerCase().includes(q) ||
          l.operator?.badgeId?.toLowerCase().includes(q),
      );
    }

    if (urgencyFilter !== "ALL") {
      result = result.filter((l) => getUrgency(l.healthScore, l.status) === urgencyFilter);
    }

    return result;
  }, [logs, search, dateFilter, urgencyFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const emergencyCount = useMemo(() => logs.filter((l) => getUrgency(l.healthScore, l.status) === "EMERGENCY").length, [logs]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Toaster />
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-md border-b-4 border-slate-900 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-900 rounded-xl flex items-center justify-center text-orange-500 shrink-0">
                <ClipboardList size={28} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-orange-600 font-black tracking-widest text-[9px] uppercase">Fleet Oversight</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                  Inspection Logs
                </h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{logs.length} total inspections recorded</p>
              </div>
            </div>
            {/* KPI pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-center min-w-16">
                <p className="text-[8px] font-black uppercase text-green-500">Passed</p>
                <p className="font-black text-green-700">{logs.filter((l) => l.status === "PASSED").length}</p>
              </div>
              <div className="px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-center min-w-16">
                <p className="text-[8px] font-black uppercase text-red-500">Failed</p>
                <p className="font-black text-red-700">{logs.filter((l) => l.status === "FAILED").length}</p>
              </div>
              {emergencyCount > 0 && (
                <div className="px-4 py-2 bg-red-100 border border-red-300 rounded-lg text-center animate-pulse min-w-16">
                  <p className="text-[8px] font-black uppercase text-red-600">Emergency</p>
                  <p className="font-black text-red-700">{emergencyCount}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <Input
                placeholder="Search asset, category, operator or badge..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9 h-10 font-bold bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>
            {/* Date filter */}
            <div className="relative sm:w-48">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
                className="pl-9 h-10 font-bold bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
              />
              {dateFilter && (
                <button onClick={() => setDateFilter("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Urgency filter chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Filter size={12} /> Urgency:
            </span>
            {URGENCY_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => { setUrgencyFilter(f); setPage(1); }}
                className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                  urgencyFilter === f
                    ? f === "EMERGENCY" ? "bg-red-600 text-white border-red-600"
                      : f === "WARNING" ? "bg-yellow-500 text-white border-yellow-500"
                      : f === "NORMAL" ? "bg-green-600 text-white border-green-600"
                      : "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
                )}
              >
                {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
                {f === "EMERGENCY" && emergencyCount > 0 && (
                  <span className={cn("ml-1.5 px-1.5 py-0.5 rounded-full text-[9px]", urgencyFilter === "EMERGENCY" ? "bg-red-700 text-white" : "bg-red-100 text-red-600")}>
                    {emergencyCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-16 text-center font-black uppercase text-sm text-slate-400">Loading inspections...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Asset</th>
                    <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Operator</th>
                    <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Submitted</th>
                    <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Health</th>
                    <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Status</th>
                    <th className="px-5 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paged.map((log) => {
                    const score = log.healthScore as number | null;
                    const urgency = getUrgency(score, log.status);
                    const uc = URGENCY_CONFIG[urgency];
                    return (
                      <tr key={log.id} className={cn(
                        "hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors",
                        urgency === "EMERGENCY" && "bg-red-50/40 dark:bg-red-900/10"
                      )}>
                        {/* Asset */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0">
                              <Tractor size={14} className="text-slate-500" />
                            </div>
                            <div>
                              <p className="font-black text-sm uppercase tracking-tight leading-tight">{log.asset?.name}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{log.asset?.category}</p>
                            </div>
                          </div>
                        </td>
                        {/* Operator */}
                        <td className="px-5 py-4">
                          <p className="font-bold text-sm">{log.operator?.name}</p>
                          <p className="text-[10px] font-mono text-orange-600">{log.operator?.badgeId}</p>
                        </td>
                        {/* Time */}
                        <td className="px-5 py-4">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{format(new Date(log.createdAt), "MMM d, yyyy")}</p>
                          <p className="text-[10px] text-slate-400 flex items-center gap-1"><Clock size={10} />{format(new Date(log.createdAt), "HH:mm")}</p>
                        </td>
                        {/* Health */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-slate-100 rounded-full h-1.5">
                              <div
                                className={cn("h-1.5 rounded-full", score !== null && score >= 70 ? "bg-green-500" : score !== null && score >= 40 ? "bg-yellow-500" : "bg-red-500")}
                                style={{ width: `${score ?? 0}%` }}
                              />
                            </div>
                            <span className={cn("text-xs font-black", score !== null && score >= 70 ? "text-green-600" : score !== null && score >= 40 ? "text-yellow-600" : "text-red-600")}>
                              {score != null ? `${score}%` : "—"}
                            </span>
                          </div>
                        </td>
                        {/* Status + urgency */}
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            <Badge className={cn(
                              "text-[9px] font-black uppercase tracking-wider w-fit border",
                              log.status === "PASSED" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"
                            )}>
                              {log.status === "PASSED" ? <CheckCircle2 size={10} className="mr-1" /> : <AlertCircle size={10} className="mr-1" />}
                              {log.status}
                            </Badge>
                            <div className={cn("flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full w-fit border", uc.cls)}>
                              <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", uc.dot)} />
                              {uc.label}
                            </div>
                          </div>
                        </td>
                        {/* View */}
                        <td className="px-5 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewLog(log)}
                            className="h-8 px-3 text-[10px] font-black uppercase tracking-widest text-orange-600 hover:bg-orange-50 hover:text-orange-700 gap-1.5"
                          >
                            <Eye size={13} /> View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filtered.length === 0 && !loading && (
                <div className="p-16 text-center space-y-3">
                  <ClipboardList size={40} className="mx-auto text-slate-200" />
                  <p className="font-black uppercase tracking-tight text-slate-400">No inspections match your filters</p>
                  <button
                    onClick={() => { setSearch(""); setDateFilter(""); setUrgencyFilter("ALL"); }}
                    className="text-orange-600 font-bold text-xs uppercase underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {filtered.length > 0 && (
                <div className="border-t border-slate-200 dark:border-slate-800 px-4">
                  <PaginationBar page={page} totalPages={totalPages} onChange={setPage} totalItems={filtered.length} itemsPerPage={PAGE_SIZE} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <InspectionDetailModal log={viewLog} open={!!viewLog} onClose={() => setViewLog(null)} />
    </div>
  );
}

/* ─────────────────────── OPERATOR INSPECTION FORM ─────────────────────── */

type Asset = {
  id: string; name: string; fuel: number; hours: number;
  health: number; location: string; status: string;
};

const PRIORITY_OPTIONS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

function OperatorInspectionForm() {
  const [myOperatorId, setMyOperatorId] = useState<number | null>(null);
  const [myStatus, setMyStatus] = useState<"ON_DUTY" | "OFF_DUTY">("OFF_DUTY");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string>("");
  const [conditions, setConditions] = useState<Record<string, Condition>>({});
  const [damageNotes, setDamageNotes] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState<string | null>(null);
  const [telFuel, setTelFuel] = useState(0);
  const [telHours, setTelHours] = useState(0);
  const [telLocation, setTelLocation] = useState("");
  // Maintenance request state
  const [needsMaintenance, setNeedsMaintenance] = useState(false);
  const [maintIssue, setMaintIssue] = useState("");
  const [maintPriority, setMaintPriority] = useState<string>("MEDIUM");
  const [maintCost, setMaintCost] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const [statusPending, startStatusTransition] = useTransition();

  useEffect(() => {
    const init = async () => {
      const res = await getMyOperatorAction();
      if (res.success && res.operator) {
        setMyOperatorId(res.operator.id);
        setMyStatus((res.operator.status as "ON_DUTY" | "OFF_DUTY") ?? "OFF_DUTY");
        if (res.operator.currentAsset) {
          const a = res.operator.currentAsset as unknown as Asset;
          setAssets([a]);
          setSelectedAssetId(a.id);
          setTelFuel(a.fuel ?? 0);
          setTelHours(a.hours ?? 0);
          setTelLocation(a.location ?? "");
        }
      }
    };
    init();
  }, []);

  const toggleStatus = () => {
    const next = myStatus === "ON_DUTY" ? "OFF_DUTY" : "ON_DUTY";
    startStatusTransition(async () => {
      const res = await updateMyStatusAction(next);
      if (res.success) {
        setMyStatus(next);
        toast.success(`Status updated to ${next === "ON_DUTY" ? "On Duty" : "Off Duty"}`);
      } else {
        toast.error("Failed to update status");
      }
    });
  };

  const currentAsset = assets.find((a) => a.id === selectedAssetId) ?? null;

  const setCondition = (itemId: string, cond: Condition) =>
    setConditions((prev) => ({ ...prev, [itemId]: cond }));

  const healthScore = useMemo(() => {
    const vals = CHECKLIST_ITEMS.map((item) => {
      const c = conditions[item.id];
      return c ? CONDITION_SCORES[c] : null;
    }).filter((v): v is number => v !== null);
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [conditions]);

  const inspectionResult = useMemo(() => {
    if (healthScore === null) return null;
    return Object.values(conditions).includes("FAILED") || healthScore < 60 ? "FAILED" : "PASSED";
  }, [healthScore, conditions]);

  const checkedCount = CHECKLIST_ITEMS.filter((i) => conditions[i.id]).length;
  const allChecked = checkedCount === CHECKLIST_ITEMS.length;
  const isNoAsset = assets.length === 0;

  const handleSubmit = () => {
    if (!selectedAssetId) { toast.error("No asset selected"); return; }
    if (!allChecked) { toast.error(`Rate all ${CHECKLIST_ITEMS.length} checklist items first`); return; }
    if (!myOperatorId) { toast.error("Operator profile not found"); return; }

    if (needsMaintenance && !maintIssue.trim()) {
      toast.error("Please describe the maintenance issue");
      return;
    }

    startTransition(async () => {
      try {
        const res = await saveInspectionAction({
          assetId: selectedAssetId,
          operatorId: myOperatorId,
          fuel: telFuel,
          hours: telHours,
          location: telLocation || undefined,
          checklistData: conditions as Record<string, string>,
          damageNotes: damageNotes || undefined,
          evidenceUrl: evidenceUrl || undefined,
          maintenanceRequest: needsMaintenance
            ? {
                issueDescription: maintIssue,
                priority: maintPriority,
                estimatedCost: maintCost ? parseFloat(maintCost) : undefined,
              }
            : undefined,
        });
        if (res.success) {
          toast.success(`Inspection submitted — ${res.status} (Health: ${res.healthScore ?? 0}%)${needsMaintenance ? " · Maintenance task logged" : ""}`, { duration: 5000 });
          setAssets((prev) => prev.map((a) => a.id === selectedAssetId ? { ...a, fuel: telFuel, hours: telHours, health: res.healthScore ?? a.health, location: telLocation || a.location } : a));
          setConditions({});
          setDamageNotes("");
          setEvidenceUrl(null);
          setNeedsMaintenance(false);
          setMaintIssue("");
          setMaintPriority("MEDIUM");
          setMaintCost("");
        } else {
          toast.error(res.error ?? "Failed to submit inspection");
        }
      } catch { toast.error("Unexpected error"); }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Toaster />
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">

        {/* HEADER */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-md border-b-4 border-orange-600 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-900 rounded-xl flex items-center justify-center text-orange-500 shrink-0">
                <Tractor size={28} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-orange-600 font-black tracking-widest text-[9px] uppercase">Daily Protocol</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="text-slate-400 font-bold text-[9px] uppercase">Fleet Inspection</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight">
                  Return Inspection
                </h2>
                {/* Duty status toggle */}
                <button
                  onClick={toggleStatus}
                  disabled={statusPending}
                  className={cn(
                    "mt-2 flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                    myStatus === "ON_DUTY"
                      ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                      : "bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200"
                  )}
                >
                  {myStatus === "ON_DUTY"
                    ? <ToggleRight size={16} className="text-green-600" />
                    : <ToggleLeft size={16} className="text-slate-400" />}
                  {statusPending ? "Updating..." : myStatus === "ON_DUTY" ? "On Duty" : "Off Duty"}
                </button>
                <div className="mt-2">
                  {isNoAsset ? (
                    <p className="text-xs font-bold text-slate-400 uppercase">No asset assigned to you yet</p>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <Tractor size={14} className="text-orange-500 shrink-0" />
                      <span className="font-black text-sm uppercase tracking-tight text-orange-600 truncate max-w-[180px] sm:max-w-xs">
                        {currentAsset?.name ?? "—"}
                      </span>
                      <Badge variant="outline" className="text-[9px] font-mono shrink-0">{currentAsset?.id}</Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {currentAsset && (
              <div className="flex items-center bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden self-start sm:self-auto shrink-0">
                <div className="px-3 sm:px-4 py-3 text-center border-r border-slate-200 dark:border-slate-700">
                  <p className="text-[8px] font-black text-slate-400 uppercase">Fuel</p>
                  <p className="text-sm sm:text-base font-black text-orange-600">{currentAsset.fuel}%</p>
                </div>
                <div className="px-3 sm:px-4 py-3 text-center border-r border-slate-200 dark:border-slate-700">
                  <p className="text-[8px] font-black text-slate-400 uppercase">Hours</p>
                  <p className="text-sm sm:text-base font-black">{currentAsset.hours}h</p>
                </div>
                <div className="px-3 sm:px-4 py-3 text-center">
                  <p className="text-[8px] font-black text-slate-400 uppercase">Health</p>
                  <p className={cn("text-sm sm:text-base font-black", currentAsset.health >= 70 ? "text-green-600" : currentAsset.health >= 40 ? "text-orange-500" : "text-red-600")}>
                    {currentAsset.health}%
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {isNoAsset ? (
          <div className="bg-white dark:bg-slate-900 p-16 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <Tractor size={48} className="mx-auto text-slate-200" />
            <p className="font-black text-xl uppercase tracking-tighter text-slate-400">No Asset Assigned</p>
            <p className="text-xs text-slate-400 font-medium">Contact your administrator to be assigned an asset before submitting inspections.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-12 gap-6">
              {/* CHECKLIST */}
              <section className="col-span-12 lg:col-span-7 rounded-md bg-white dark:bg-slate-900 p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 flex items-center justify-center rounded-lg shrink-0">
                      <CheckSquare className="text-orange-600" size={20} />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tighter">Inspection Checklist</h3>
                  </div>
                  <span className={cn("text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shrink-0", allChecked ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700")}>
                    {checkedCount}/{CHECKLIST_ITEMS.length}
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap mb-4 px-1">
                  {CONDITIONS.map((c) => (
                    <div key={c} className={cn("flex items-center gap-1 text-[9px] font-black uppercase", CONDITION_CONFIG[c].text)}>
                      <span className={cn("w-2 h-2 rounded-full inline-block", CONDITION_CONFIG[c].active.split(" ")[0])} />
                      {CONDITION_CONFIG[c].label}
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  {CHECKLIST_ITEMS.map((item) => {
                    const current = conditions[item.id];
                    return (
                      <div key={item.id} className={cn(
                        "flex items-center justify-between gap-3 p-3 rounded-xl border transition-all",
                        current
                          ? cn("border-2", current === "GOOD" ? "border-green-200 bg-green-50/50" : current === "FAIR" ? "border-yellow-200 bg-yellow-50/50" : current === "POOR" ? "border-orange-200 bg-orange-50/50" : "border-red-200 bg-red-50/50")
                          : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50"
                      )}>
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={cn("shrink-0 transition-colors", current ? CONDITION_CONFIG[current].text : "text-slate-400")}>{item.icon}</span>
                          <span className="font-bold text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 uppercase tracking-tight leading-tight">{item.label}</span>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {CONDITIONS.map((cond) => (
                            <button
                              key={cond}
                              onClick={() => setCondition(item.id, cond)}
                              title={CONDITION_CONFIG[cond].label}
                              className={cn(
                                "w-9 h-7 sm:w-12 sm:h-8 text-[8px] sm:text-[9px] font-black uppercase rounded border transition-all",
                                current === cond ? CONDITION_CONFIG[cond].active : "bg-white border-slate-200 text-slate-400 hover:border-slate-400"
                              )}
                            >
                              {CONDITION_CONFIG[cond].label.slice(0, cond === "FAILED" ? 4 : 1)}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* RIGHT COLUMN */}
              <section className="col-span-12 lg:col-span-5 flex flex-col gap-6">
                {/* Auto Health Score */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded-lg">
                      <Activity className="text-slate-900" size={20} />
                    </div>
                    <h3 className="text-base font-black uppercase tracking-tighter">Computed Result</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Health Score</p>
                      <p className={cn("text-3xl font-black", healthScore === null ? "text-slate-300" : healthScore >= 70 ? "text-green-600" : healthScore >= 40 ? "text-orange-500" : "text-red-600")}>
                        {healthScore !== null ? `${healthScore}%` : "—"}
                      </p>
                    </div>
                    {healthScore !== null && (
                      <div className="w-full bg-slate-100 rounded-full h-3">
                        <div className={cn("h-3 rounded-full transition-all duration-500", healthScore >= 70 ? "bg-green-500" : healthScore >= 40 ? "bg-orange-500" : "bg-red-500")} style={{ width: `${healthScore}%` }} />
                      </div>
                    )}
                    <div className="flex gap-3">
                      <div className={cn("flex-1 py-3 rounded-lg font-black uppercase text-sm tracking-widest text-center", inspectionResult === "PASSED" ? "bg-green-600 text-white shadow-lg" : "bg-slate-100 text-slate-400")}>Passed</div>
                      <div className={cn("flex-1 py-3 rounded-lg font-black uppercase text-sm tracking-widest text-center", inspectionResult === "FAILED" ? "bg-red-600 text-white shadow-lg" : "bg-slate-100 text-slate-400")}>Failed</div>
                    </div>
                    <p className="text-[9px] text-slate-400 font-medium text-center">Determined automatically from checklist conditions</p>
                  </div>
                </div>

                {/* Telemetry */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded-lg">
                      <Gauge className="text-slate-900" size={20} />
                    </div>
                    <h3 className="text-base font-black uppercase tracking-tighter">End-of-Day Readings</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fuel Level (%)</label>
                      <Input type="number" min={0} max={100} value={telFuel} onChange={(e) => setTelFuel(Number(e.target.value))} className="h-10 font-bold bg-slate-50 dark:bg-slate-950 border-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Engine Hours</label>
                      <Input type="number" min={0} value={telHours} onChange={(e) => setTelHours(Number(e.target.value))} className="h-10 font-bold bg-slate-50 dark:bg-slate-950 border-none" />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Location</label>
                      <Input value={telLocation} onChange={(e) => setTelLocation(e.target.value)} placeholder="e.g. Site Alpha - Bay 3" className="h-10 font-bold bg-slate-50 dark:bg-slate-950 border-none" />
                    </div>
                  </div>
                </div>
              </section>

              {/* DAMAGE NOTES */}
              <section className="col-span-12 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-red-100 flex items-center justify-center rounded-lg shrink-0">
                    <AlertTriangle className="text-red-600" size={20} />
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tighter">Observations & Evidence</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Observation Log</label>
                    <Textarea value={damageNotes} onChange={(e) => setDamageNotes(e.target.value)} placeholder="Describe any issues, abnormalities, scratches, or mechanical concerns..." className="min-h-36 bg-slate-50 dark:bg-slate-950 border-none font-medium text-sm" />
                  </div>
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Visual Evidence</label>
                    <label className="flex-1 min-h-36 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center justify-center gap-3 p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer group">
                      <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/upload", { method: "POST", body: fd });
                        if (res.ok) { const d = await res.json(); setEvidenceUrl(d.url); toast.success("Photo uploaded"); }
                        else toast.error("Upload failed");
                      }} />
                      {evidenceUrl ? (
                        <div className="text-center">
                          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2"><Camera className="text-green-600" size={20} /></div>
                          <p className="font-black text-xs uppercase tracking-tight text-green-600">Photo Attached</p>
                          <p className="text-[9px] text-slate-400 mt-0.5">Click to replace</p>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform"><Camera className="text-orange-600" size={20} /></div>
                          <div className="text-center">
                            <p className="font-black text-xs uppercase tracking-tight">Upload Evidence Photo</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">PNG, JPG (Max 5MB)</p>
                          </div>
                        </>
                      )}
                    </label>
                  </div>
                </div>
              </section>

              {/* MAINTENANCE REQUEST */}
              <section className="col-span-12 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 flex items-center justify-center rounded-lg shrink-0">
                      <Wrench className="text-orange-600" size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tighter">Maintenance Request</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Flag if this asset requires maintenance before next use</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNeedsMaintenance((v) => !v)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all shrink-0",
                      needsMaintenance
                        ? "bg-orange-600 border-orange-600 text-white"
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-400"
                    )}
                  >
                    {needsMaintenance ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    {needsMaintenance ? "Needs Maintenance" : "No Maintenance"}
                  </button>
                </div>

                {needsMaintenance && (
                  <div className="mt-5 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-5">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Issue Description *</label>
                      <Textarea
                        value={maintIssue}
                        onChange={(e) => setMaintIssue(e.target.value)}
                        placeholder="Describe the maintenance issue in detail..."
                        className="min-h-24 bg-slate-50 dark:bg-slate-950 border-none font-medium text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Priority Level</label>
                        <div className="flex gap-2 flex-wrap">
                          {PRIORITY_OPTIONS.map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setMaintPriority(p)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all",
                                maintPriority === p
                                  ? p === "CRITICAL" ? "bg-red-600 text-white border-red-600"
                                    : p === "HIGH" ? "bg-orange-500 text-white border-orange-500"
                                    : p === "MEDIUM" ? "bg-yellow-500 text-white border-yellow-500"
                                    : "bg-slate-500 text-white border-slate-500"
                                  : "bg-white border-slate-200 text-slate-500 hover:border-slate-400"
                              )}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Estimated Cost (optional)</label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                          <Input
                            type="number"
                            min={0}
                            step={0.01}
                            value={maintCost}
                            onChange={(e) => setMaintCost(e.target.value)}
                            placeholder="0.00"
                            className="pl-8 h-10 font-bold bg-slate-50 dark:bg-slate-950 border-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* SUBMIT */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Progress: <span className={allChecked ? "text-green-600" : "text-orange-600"}>{checkedCount}/{CHECKLIST_ITEMS.length} items rated</span>
                </p>
                {healthScore !== null && (
                  <p className="text-[10px] font-bold text-slate-400">
                    Health: <span className="font-black text-slate-700 dark:text-white">{healthScore}%</span>
                    {" · "} Result: <span className={inspectionResult === "PASSED" ? "text-green-600 font-black" : "text-red-600 font-black"}>{inspectionResult}</span>
                  </p>
                )}
              </div>
              <Button
                onClick={handleSubmit}
                disabled={isPending || !selectedAssetId || !allChecked}
                className="bg-orange-600 hover:bg-orange-700 cursor-pointer text-white font-black uppercase tracking-widest text-xs h-12 px-8 gap-2 shadow-xl rounded-md disabled:opacity-60 w-full sm:w-auto"
              >
                <Save size={16} />
                {isPending ? "Submitting..." : "Submit Inspection"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────── PAGE ENTRY POINT ─────────────────────── */

export default function InspectionPage() {
  const [role, setRole] = useState<string | undefined>(undefined);
  const [roleLoaded, setRoleLoaded] = useState(false);

  useEffect(() => {
    getSessionUserAction().then((u) => {
      setRole((u as any)?.role as string | undefined);
      setRoleLoaded(true);
    });
  }, []);

  if (!roleLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Loading...</p>
      </div>
    );
  }

  if (role === "ADMIN" || role === "MANAGER") {
    return <AdminInspectionView />;
  }

  return <OperatorInspectionForm />;
}
