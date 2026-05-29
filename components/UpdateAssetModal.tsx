"use client";
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function UpdateAssetModal({ asset, onClose, onSave }: any) {
  const [formData, setFormData] = useState({ ...asset });

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-106.5 border-t-4 border-orange-600">
        <DialogHeader>
          <DialogTitle className="text-xl font-black uppercase">Manual Log Entry</DialogTitle>
          <p className="text-xs text-slate-400 uppercase font-bold">Update specifications for {asset.id}</p>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label className="text-[10px] font-black uppercase">Current Fuel Level (%)</Label>
            <Input 
              type="number" 
              value={formData.fuel} 
              onChange={(e) => setFormData({...formData, fuel: e.target.value})}
              className="font-bold focus-visible:ring-orange-600"
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-[10px] font-black uppercase">Total Engine Hours</Label>
            <Input 
              type="number" 
              value={formData.hours} 
              onChange={(e) => setFormData({...formData, hours: e.target.value})}
              className="font-bold focus-visible:ring-orange-600"
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-[10px] font-black uppercase">Current Location</Label>
            <Input 
              value={formData.location} 
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              className="font-bold focus-visible:ring-orange-600"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="font-bold text-[10px] uppercase">Cancel</Button>
          <Button 
            onClick={() => onSave({...formData, lastUpdated: new Date().toISOString().split('T')[0]})}
            className="bg-orange-600 hover:bg-orange-700 font-bold uppercase text-[10px]"
          >
            Commit Log Entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}