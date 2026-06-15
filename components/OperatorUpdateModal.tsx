"use client";
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Fuel,
  Clock,
  MapPin,
  Save,
  HardHat,
  Lock,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { updateAssetTelemetryAction } from "@/app/actions/inspections";

interface OperatorUpdateProps {
  asset: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updatedData: any) => void;
}

export function OperatorUpdateModal({ asset, isOpen, onClose, onUpdate }: OperatorUpdateProps) {
  const [logs, setLogs] = useState({
    fuel: asset?.fuel || 0,
    hours: asset?.hours || 0,
    location: asset?.location || "",
  });
  const [saving, setSaving] = useState(false);

  if (!asset) return null;

  const handleSave = async () => {
    setSaving(true);
    await updateAssetTelemetryAction(asset.id, {
      fuel: logs.fuel,
      hours: logs.hours,
      location: logs.location,
    });
    setSaving(false);
    onUpdate(asset.id, {
      ...logs,
      lastUpdated: new Date().toLocaleDateString('en-GB'),
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-106.25 flex flex-wrap border-t-8 rounded-sm border-orange-600 bg-white dark:bg-slate-950">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <HardHat className="text-orange-600" size={24} />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-tighter">
                End-of-Shift Log
              </DialogTitle>
              <DialogDescription className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Daily Telemetry Report
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-6 rounded-md py-4">
          {/* READ-ONLY FIELD (Operator cannot change Name/ID) */}
          <div className="space-y-2 group">
            <Label className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
              <Lock size={10} /> Machine Identity (Locked)
            </Label>
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-xs font-bold text-slate-500">
              {asset.name} <span className="text-orange-600 ml-2 font-mono">[{asset.id}]</span>
            </div>
          </div>

          <div className="p-4 bg-orange-50/50 dark:bg-orange-900/10 rounded-xl border border-orange-100 dark:border-orange-800/50 space-y-5">
            {/* FUEL INPUT */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase  flex items-center gap-1">
                <Fuel size={14} className="text-orange-600" /> % Current Fuel Level(less than 100%) 
              </Label>
              <Input
                type="text"
                value={logs.fuel || ""}
                className="font-black text-lg  rounded-md bg-white dark:bg-slate-950 h-12"
                onChange={(e) => setLogs({ ...logs, fuel: parseInt(e.target.value) })}
              />
            </div>

            {/* HOURS INPUT */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black  uppercase flex items-center gap-1">
                <Clock size={14} className="text-orange-600" /> Total Engine Hours
              </Label>
              <Input
                type="text"
                value={logs.hours || ""}
                className="font-black text-lg rounded-md bg-white dark:bg-slate-950 h-12"
                onChange={(e) => setLogs({ ...logs, hours: parseInt(e.target.value) })}
              />
            </div>

            {/* LOCATION INPUT */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase flex items-center gap-1">
                <MapPin size={14} className="text-orange-600" /> Deployment Location
              </Label>
              <Input
                value={logs.location}
                placeholder="Site name or Coordinates"
                className="font-bold bg-white rounded-md dark:bg-slate-950 h-12"
                onChange={(e) => setLogs({ ...logs, location: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 border border-dashed border-slate-200 rounded-lg">
            <AlertCircle size={14} className="text-slate-400 mt-0.5" />
            <p className="text-[9px] text-slate-500 font-medium leading-relaxed uppercase">
              By submitting, you confirm that the mechanical levels above match the physical machine status at the end of the shift.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-slate-800 hover:bg-black rounded-lg text-white cursor-pointer font-black uppercase py-7 shadow-xl transition-all active:scale-95 gap-2 tracking-widest"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? "Saving..." : "Commit Daily Records"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}