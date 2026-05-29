"use client";
import React, { useState } from 'react';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  Tractor, UserCheck, Search, 
  ArrowRightLeft, AlertCircle 
} from 'lucide-react';
import { Input } from "@/components/ui/input";

export function AssignAssetModal({ operator, fleet, isOpen, onClose, onConfirm }: any) {
  const [search, setSearch] = useState("");
  const [selectedAssetId, setSelectedAssetId] = useState("");

  // Filter available fleet based on search
  const availableAssets = (fleet||[]).filter((a: any) => 
    a.id.toLowerCase().includes(search.toLowerCase()) || 
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-112.5 border-t-8 border-slate-900">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <ArrowRightLeft className="text-orange-600" size={20} />
            </div>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">
              Deployment Assignment
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* Target Operator Info */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400">Target Operator</p>
              <p className="font-bold text-slate-900 uppercase">{operator?.name}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase text-slate-400">Badge ID</p>
              <p className="font-mono text-xs font-bold text-orange-600">{operator?.id}</p>
            </div>
          </div>

          {/* Searchable Asset List */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Select Heavy Asset</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <Input 
                placeholder="Search Serial or Model..." 
                className="pl-10 font-bold"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="max-h-50] overflow-y-auto border rounded-xl divide-y bg-white">
              {availableAssets.map((asset: any) => (
                <button
                  key={asset.id}
                  onClick={() => setSelectedAssetId(asset.id)}
                  className={`w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${selectedAssetId === asset.id ? 'bg-orange-50 border-orange-200' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <Tractor size={18} className={selectedAssetId === asset.id ? 'text-orange-600' : 'text-slate-400'} />
                    <div className="text-left">
                      <p className="text-xs font-black uppercase">{asset.name}</p>
                      <p className="text-[9px] font-mono text-slate-400">{asset.id}</p>
                    </div>
                  </div>
                  {selectedAssetId === asset.id && <UserCheck size={16} className="text-orange-600" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg">
            <AlertCircle size={14} className="text-blue-600 mt-0.5" />
            <p className="text-[9px] text-blue-700 font-bold leading-relaxed uppercase">
              Note: Assigning this asset will revoke any previous machine assignments for this operator.
            </p>
          </div>
        </div>

        <DialogFooter className="bg-slate-50 -mx-6 -mb-6 p-6">
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px]">Cancel</Button>
          <Button 
            disabled={!selectedAssetId}
            onClick={() => onConfirm(operator.id, selectedAssetId)}
            className="bg-slate-900 hover:bg-black text-white font-black uppercase text-[10px] px-8"
          >
            Confirm Assignment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}