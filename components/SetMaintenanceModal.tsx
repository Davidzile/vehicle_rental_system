"use client";
import { useEffect, useState, useTransition } from "react";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { setMaintenanceDatesAction } from "@/app/actions/assets";
import { Wrench } from "lucide-react";
import { toast } from "sonner";

type Asset = { id: string; name: string; specs?: Record<string, unknown> | null };

interface SetMaintenanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  onSaved: (assetId: string, lastMaintenance: string, nextMaintenance: string | null) => void;
}

export function SetMaintenanceModal({ isOpen, onClose, asset, onSaved }: SetMaintenanceModalProps) {
  const [lastDate, setLastDate] = useState("");
  const [nextDate, setNextDate] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen) return;
    const sp = asset?.specs as Record<string, unknown> | null | undefined;
    setLastDate((sp?.lastMaintenance as string) ?? "");
    setNextDate((sp?.nextMaintenance as string) ?? "");
  }, [isOpen, asset?.id]);

  const handleSave = () => {
    if (!asset || !lastDate) {
      toast.error("Last maintenance date is required");
      return;
    }
    startTransition(async () => {
      const res = await setMaintenanceDatesAction(asset.id, {
        lastMaintenance: lastDate,
        nextMaintenance: nextDate || null,
      });
      if (res.success) {
        toast.success("Maintenance dates saved");
        onSaved(asset.id, lastDate, nextDate || null);
        onClose();
      } else {
        toast.error("Failed to save maintenance dates");
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm border-t-8 border-blue-600">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 bg-blue-100 rounded">
              <Wrench className="text-blue-600" size={18} />
            </div>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">
              Schedule Maintenance
            </DialogTitle>
          </div>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            {asset?.name} — Set maintenance window
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              Last Maintenance Date <span className="text-red-500">*</span>
            </Label>
            <Input
              type="date"
              value={lastDate}
              onChange={(e) => setLastDate(e.target.value)}
              className="font-bold"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              Next Maintenance Date <span className="text-slate-400">(optional)</span>
            </Label>
            <Input
              type="date"
              value={nextDate}
              onChange={(e) => setNextDate(e.target.value)}
              className="font-bold"
            />
            <p className="text-[10px] text-slate-400 font-medium">Leave blank if not yet scheduled.</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px]">Cancel</Button>
          <Button
            onClick={handleSave}
            disabled={isPending || !lastDate}
            className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest px-6 disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Save Dates"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
