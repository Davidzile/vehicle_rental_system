"use client";
import { useState } from 'react';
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
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useImageUpload } from "@/lib/useImageUpload";
import { Tractor, ShieldCheck, Gauge, HardHat } from 'lucide-react';
import { toast } from "sonner";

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
    priceDay: 0,
    location: "",
    engine: "",
    power: "",
    weight: "",
    maxReach: "",
    maxDepth: "",
    fuelType: "",
    operatorRate: "",
    bucketCapacity: "",
    status: "Active",
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { upload, uploading } = useImageUpload();

  const set = (patch: Partial<typeof formData>) =>
    setFormData((prev) => ({ ...prev, ...patch }));

  const handleClose = () => {
    setFormData({
      id: "", name: "", category: "Construction", priceDay: 0,
      location: "", engine: "", power: "", weight: "",
      maxReach: "", maxDepth: "", fuelType: "", operatorRate: "",
      bucketCapacity: "", status: "Active",
    });
    setImagePreview(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.location) {
      toast.error("Name and location are required");
      return;
    }

    let imageUrl: string | undefined = undefined;
    if (imagePreview && imagePreview.startsWith("blob:")) {
      const inputEl = document.querySelector<HTMLInputElement>('input[type="file"][accept]');
      const file = inputEl?.files?.[0];
      if (file) {
        const uploaded = await upload(file);
        if (uploaded) {
          imageUrl = uploaded;
        } else {
          toast.error("Image upload failed");
          return;
        }
      }
    } else if (imagePreview) {
      imageUrl = imagePreview;
    }

    const payload: AssetPayload = {
      id: formData.id || undefined,
      name: formData.name,
      category: formData.category,
      location: formData.location,
      priceDay: formData.priceDay ?? 0,
      specs: {
        engine: formData.engine,
        power: formData.power,
        weight: formData.weight,
        maxReach: formData.maxReach,
        maxDepth: formData.maxDepth,
        fuelType: formData.fuelType,
        operatorRate: formData.operatorRate,
        bucketCapacity: formData.bucketCapacity,
        imageUrl: imageUrl ?? undefined,
      },
      status: formData.status,
    };

    try {
      const res = await createAssetAction(payload);
      if (res?.success && res.asset) {
        toast.success("Asset registered to fleet");
        onSave?.(res.asset as unknown as Asset);
        handleClose();
      } else {
        toast.error("Failed to register asset");
        console.error('createAssetAction failed', res);
      }
    } catch (err) {
      toast.error("Unexpected error");
      console.error('create asset error', err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl border-t-8 border-orange-600 overflow-y-auto max-h-[90vh]">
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

        <div className="space-y-6 py-4">

          {/* IMAGE UPLOAD */}
          <ImageUpload
            value={imagePreview}
            onChange={setImagePreview}
            label="Asset Photo"
          />

          {/* IDENTITY */}
          <div className="space-y-4">
            <h4 className="text-[11px] font-black uppercase text-orange-600 flex items-center gap-2">
              <ShieldCheck size={14} /> Identity & Designation
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase">Asset ID (Serial)</Label>
                <Input
                  placeholder="e.g. CAT-980K-001"
                  className="font-bold uppercase placeholder:font-normal"
                  value={formData.id}
                  onChange={(e) => set({ id: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase">Model Name</Label>
                <Input
                  placeholder="e.g. Caterpillar 980K"
                  className="font-bold"
                  value={formData.name}
                  onChange={(e) => set({ name: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase">Asset Category</Label>
                <Select defaultValue={formData.category} onValueChange={(val: string | null) => val && set({ category: val })}>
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
                  value={formData.location}
                  onChange={(e) => set({ location: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Daily Rate ($/day)</Label>
              <Input
                type="number"
                min={0}
                placeholder="e.g. 2500"
                className="font-bold"
                value={formData.priceDay || ""}
                onChange={(e) => set({ priceDay: Number(e.target.value) })}
              />
            </div>
          </div>

          {/* MECHANICAL SPECS */}
          <div className="pt-4 space-y-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-[11px] font-black uppercase text-slate-400 flex items-center gap-2">
              <Gauge size={14} /> Mechanical Specifications
            </h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Engine Type</Label>
                <Input placeholder="V8 Turbo" className="text-xs font-bold" value={formData.engine} onChange={(e) => set({ engine: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Net Power</Label>
                <Input placeholder="300 kW" className="text-xs font-bold" value={formData.power} onChange={(e) => set({ power: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Weight</Label>
                <Input placeholder="31,000 kg" className="text-xs font-bold" value={formData.weight} onChange={(e) => set({ weight: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Max Reach</Label>
                <Input placeholder="9.5 m" className="text-xs font-bold" value={formData.maxReach} onChange={(e) => set({ maxReach: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Max Depth</Label>
                <Input placeholder="6.2 m" className="text-xs font-bold" value={formData.maxDepth} onChange={(e) => set({ maxDepth: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Fuel Type</Label>
                <Input placeholder="Diesel" className="text-xs font-bold" value={formData.fuelType} onChange={(e) => set({ fuelType: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Operator Rate/day</Label>
                <Input placeholder="$450/day" className="text-xs font-bold" value={formData.operatorRate} onChange={(e) => set({ operatorRate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Bucket Capacity</Label>
                <Input placeholder="1.5 m³" className="text-xs font-bold" value={formData.bucketCapacity} onChange={(e) => set({ bucketCapacity: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="bg-slate-50 dark:bg-slate-900 -mx-6 -mb-6 p-6 mt-4">
          <Button variant="ghost" onClick={handleClose} className="font-bold uppercase text-[10px]">Cancel</Button>
          <Button
            onClick={handleSubmit}
            disabled={uploading}
            className="bg-slate-900 hover:bg-black text-white px-8 font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg disabled:opacity-60"
          >
            <HardHat size={14} /> {uploading ? "Uploading..." : "Register Asset to Fleet"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
