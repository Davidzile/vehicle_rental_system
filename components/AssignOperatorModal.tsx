"use client";
import { useEffect, useState, useTransition } from "react";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { fetchOperatorsAction, assignAssetToOperatorAction, updateOperatorAction } from "@/app/actions/operators";
import { ArrowRightLeft, UserRoundCog } from "lucide-react";
import { toast } from "sonner";

type Operator = { id: number; name: string; badgeId: string; status: string; currentAssetId: string | null };
type Asset = { id: string; name: string };

interface AssignOperatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  currentOperator?: { id: number; name: string } | null;
  onAssigned: (assetId: string, operatorId: number | null, operatorName: string | null) => void;
}

export function AssignOperatorModal({ isOpen, onClose, asset, currentOperator, onAssigned }: AssignOperatorModalProps) {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen) return;
    fetchOperatorsAction().then((ops) => setOperators((ops as Operator[]) ?? []));
    setSelectedId(currentOperator?.id ?? null);
  }, [isOpen]);

  const handleConfirm = () => {
    if (!asset) return;
    startTransition(async () => {
      if (selectedId === null) {
        if (!currentOperator) { onClose(); return; }
        const res = await updateOperatorAction(currentOperator.id, { currentAssetId: null });
        if (res.success) {
          toast.success("Operator unassigned");
          onAssigned(asset.id, null, null);
          onClose();
        } else {
          toast.error("Failed to unassign operator");
        }
      } else {
        const res = await assignAssetToOperatorAction(selectedId, asset.id);
        if (res.success) {
          const op = operators.find((o) => o.id === selectedId);
          toast.success(`Assigned to ${op?.name}`);
          onAssigned(asset.id, selectedId, op?.name ?? "");
          onClose();
        } else {
          toast.error("Failed to assign operator");
        }
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-t-8 border-amber-500">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 bg-amber-100 rounded">
              <ArrowRightLeft className="text-amber-600" size={18} />
            </div>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">
              Reassign Asset
            </DialogTitle>
          </div>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            {asset?.name} — Select operator to assign
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2 max-h-72 overflow-y-auto pr-1">
          <button
            onClick={() => setSelectedId(null)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left ${
              selectedId === null ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
              <UserRoundCog size={14} className="text-slate-500" />
            </div>
            <div>
              <p className="font-black text-sm uppercase tracking-tight text-slate-500">Unassign</p>
              <p className="text-[10px] text-slate-400">Remove current operator assignment</p>
            </div>
          </button>

          {operators.map((op) => (
            <button
              key={op.id}
              onClick={() => setSelectedId(op.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left ${
                selectedId === op.id ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-sm">
                {op.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-sm uppercase tracking-tight">{op.name}</p>
                <p className="text-[10px] font-mono text-orange-600">{op.badgeId}</p>
              </div>
              {op.currentAssetId && op.currentAssetId !== asset?.id && (
                <span className="text-[9px] font-black uppercase tracking-widest bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full shrink-0">
                  Busy
                </span>
              )}
              {op.currentAssetId === asset?.id && (
                <span className="text-[9px] font-black uppercase tracking-widest bg-green-100 text-green-600 px-2 py-0.5 rounded-full shrink-0">
                  Current
                </span>
              )}
            </button>
          ))}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px]">Cancel</Button>
          <Button
            onClick={handleConfirm}
            disabled={isPending}
            className="bg-amber-500 hover:bg-amber-600 text-white font-black uppercase text-[10px] tracking-widest px-6 disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Confirm Assignment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
