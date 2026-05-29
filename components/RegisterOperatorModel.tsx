"use client";
import React, { useState } from 'react';
import { createOperatorAction } from '@/app/actions/operators';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserPlus, ShieldCheck } from 'lucide-react';

type Operator = {
  id: number | string;
  name: string;
  badgeId: string;
  currentAssetId?: string | null;
};

interface RegisterOperatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (op: Operator) => void;
}

export function RegisterOperatorModal({ isOpen, onClose, onSave }: RegisterOperatorModalProps) {
  const [opData, setOpData] = useState({
    name: "",
    badgeId: "",
    assignedAsset: "",
    accessPin: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await createOperatorAction({
        name: opData.name,
        badgeId: opData.badgeId,
      });
      if (res?.success) {
        onSave?.(res.operator);
        onClose?.();
      } else {
        setError(res?.error ?? 'Failed to create operator');
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-106.25 border-t-8 border-slate-900 rounded-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-100 rounded-md">
              <UserPlus className="text-slate-900" size={20} />
            </div>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">
              Authorize New Operator
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase text-slate-400">Full Name</Label>
            <Input 
              placeholder="e.g. Kassim Majaliwa" 
              className="font-bold rounded-md focus:ring-slate-600"
              onChange={(e) => setOpData({...opData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400">Badge ID</Label>
              <Input 
                placeholder="OP-990" 
                className="font-mono rounded-md font-bold uppercase"
                onChange={(e) => setOpData({...opData, badgeId: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400">Access PIN</Label>
              <Input 
                type="password" 
                placeholder="****" 
                maxLength={4}
                className="font-bold text-center rounded-md tracking-widest"
                onChange={(e) => setOpData({...opData, accessPin: e.target.value})}
              />
            </div>
          </div>

          <div className="p-4 bg-orange-50 border border-orange-100 rounded-md">
            <p className="text-[10px] font-bold text-orange-800 uppercase flex items-center gap-2">
              <ShieldCheck size={14} /> Permission Level: Restricted
            </p>
            <p className="text-[9px] text-orange-600 mt-1">
              Operators can only update Fuel, Hours, and Location logs. They cannot delete assets or modify core specifications.
            </p>
          </div>
        </div>

        <DialogFooter className="bg-slate-50 -mx-6 -mb-6 p-6">
          <Button variant="ghost" onClick={onClose} className="font-bold hover:bg-amber-200 rounded-md cursor-pointer  uppercase text-[10px]">Cancel</Button>
          <div className="flex items-center gap-2">
            {error && <p className="text-xs text-red-600">{error}</p>}
            <Button
              disabled={loading}
              onClick={handleCreate}
              className="bg-slate-900 hover:bg-black rounded-md text-white font-black uppercase  cursor-pointer text-[10px] tracking-widest"
            >
              {loading ? 'Creating…' : 'Create Operator Account'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}