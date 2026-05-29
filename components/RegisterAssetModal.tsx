"use client";
import React, { useState } from 'react';
import { createAssetAction } from '@/app/actions/assets';
import { 
  Dialog, DialogContent, DialogHeader, 
  DialogTitle, DialogFooter, DialogDescription 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select, SelectContent, SelectItem, 
  SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Tractor, ShieldCheck, Gauge, HardHat } from 'lucide-react';

type AssetPayload = {
  id?: string;
  name: string;
  category: string;
  location: string;
  priceDay: number;
  specs: Record<string, unknown>;
  status?: string;
};

type Asset = AssetPayload & { id: string };

interface RegisterAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (asset: Asset) => void;
}

export function RegisterAssetModal({ isOpen, onClose, onSave }: RegisterAssetModalProps) {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    category: "Construction",
    fuel: 100,
    hours: 0,
    priceDay: 0,
    location: "",
    engine: "",
    power: "",
    weight: "",
    status: "Active"
  });

  const handleSubmit = async () => {
    // In a real app, you'd send this to your Next.js API route
    const payload = {
      id: formData.id || undefined,
      name: formData.name,
      category: formData.category,
      location: formData.location,
      priceDay: formData.priceDay ?? 0,
      specs: {
        engine: formData.engine,
        power: formData.power,
        weight: formData.weight,
      },
      status: formData.status,
    };

    try {
      const res = await createAssetAction(payload as AssetPayload);
      if (res?.success) {
        onSave?.(res.asset);
        onClose();
      } else {
        console.error('createAssetAction failed', res);
      }
    } catch (err) {
      console.error('create asset error', err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-150 border-t-8 border-orange-600 overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-orange-100 rounded">
              <Tractor className="text-orange-600" size={20} />
            </div>
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter">
              Register New Asset
            </DialogTitle>
          </div>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            System Entry: Commissioning New Machinery to Fleet
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-6 py-6">
          {/* --- BASIC IDENTITY --- */}
          <div className="col-span-2 space-y-4">
            <h4 className="text-[11px] font-black uppercase text-orange-600 flex items-center gap-2">
              <ShieldCheck size={14} /> Identity & Designation
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase">Asset ID (Serial)</Label>
                <Input 
                  placeholder="e.g. CAT-980K-001" 
                  className="font-bold uppercase placeholder:font-normal"
                  onChange={(e) => setFormData({...formData, id: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase">Model Name</Label>
                <Input 
                  placeholder="e.g. Caterpillar 980K" 
                  className="font-bold"
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* --- CATEGORY & LOCATION --- */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase">Asset Category</Label>
            <Select onValueChange={(val: string) => setFormData({...formData, category: val})}>
              <SelectTrigger className="font-bold">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Construction" className="font-bold">Construction</SelectItem>
                <SelectItem value="Agriculture" className="font-bold">Agriculture</SelectItem>
                <SelectItem value="Logistics" className="font-bold">Logistics</SelectItem>
                <SelectItem value="Mining" className="font-bold">Mining</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase">Current Deployment Site</Label>
            <Input 
              placeholder="e.g. Site Alpha" 
              className="font-bold"
              onChange={(e) => setFormData({...formData, location: e.target.value})}
            />
          </div>

          {/* --- MECHANICAL SPECS --- */}
          <div className="col-span-2 pt-4 space-y-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-[11px] font-black uppercase text-slate-400 flex items-center gap-2">
              <Gauge size={14} /> Mechanical Specifications
            </h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Engine Type</Label>
                <Input 
                  placeholder="V8 Turbo" 
                  className="text-xs font-bold"
                  onChange={(e) => setFormData({...formData, engine: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Net Power</Label>
                <Input 
                  placeholder="300 kW" 
                  className="text-xs font-bold"
                  onChange={(e) => setFormData({...formData, power: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Weight</Label>
                <Input 
                  placeholder="31,000 kg" 
                  className="text-xs font-bold"
                  onChange={(e) => setFormData({...formData, weight: e.target.value})}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="bg-slate-50 dark:bg-slate-900 -mx-6 -mb-6 p-6 mt-4">
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px]">Cancel</Button>
          <Button 
            onClick={handleSubmit}
            className="bg-slate-900 hover:bg-black text-white px-8 font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg"
          >
            <HardHat size={14} /> Register Asset to Fleet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}