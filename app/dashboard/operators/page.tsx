"use client";
import React, { useState } from 'react';
import { 
  Save, ChevronRight, CheckSquare, 
  Droplet, Fuel, Lightbulb, LucideToolbox, 
  CreditCard, AlertTriangle, Camera, 
  Trash2, Info, Gauge, 
  Tractor
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { OperatorUpdateModal } from '@/components/OperatorUpdateModal';

export default function ReturnInspection() {
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  
  // Mock State for the specific asset being inspected
  const [currentAsset, setCurrentAsset] = useState({
    id: "XC-9442",
    name: "CAT 320 Next Gen Excavator",
    fuel: 82,
    hours: 4150,
    location: "Site Alpha",
    status:"active"
  });

  const handleLiveUpdate = (id: string, updatedData: any) => {
    // This updates the local state so the Checklist and Summary reflect the new data immediately
    setCurrentAsset(prev => ({ ...prev, ...updatedData }));
    console.log("Telemetry Synced for ID:", id);
  };
  return (
    <div className=" min-h-screen bg-slate-50 dark:bg-slate-950">
 <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-10">
        
        {/* --- IMPROVED HEADER WITH INTEGRATION --- */}
        <div className="bg-white dark:bg-slate-900 p-8  rounded-md  border-b-4 border-orange-600 shadow-sm flex lg:flex-row  flex-wrap  md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center text-orange-500 shadow-inner">
               <Tractor size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-orange-600 font-black tracking-widest text-[10px] uppercase">Post-Rental Protocol</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="text-slate-400 font-bold text-[10px] uppercase">ID: {currentAsset.id}</span>
              </div>
              <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Return Inspection</h2>
            </div>
          </div>


          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="px-4 text-center border-r border-slate-200 dark:border-slate-700">
              <p className="text-[9px] font-black text-slate-400 uppercase">Current Fuel</p>
              <p className="text-lg font-black text-orange-600">{currentAsset.fuel}%</p>
            </div>
            <div className="px-4 text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">Current Hours</p>
              <p className="text-lg font-black">{currentAsset.hours}h</p>
            </div>
            {/* THE INTEGRATION BUTTON */}
            <Button 
              onClick={() => setIsUpdateModalOpen(true)}
              variant="default" 
              className="bg-slate-900 hover:bg-black cursor-pointer rounded-md text-white font-black uppercase text-[10px] h-12 px-4 ml-2"
            >
              <Gauge size={16} className="mr-2 text-orange-500" /> 
              Sync Telemetry
            </Button>
          <OperatorUpdateModal 
          asset={currentAsset}
          isOpen={isUpdateModalOpen}
          onClose={() => setIsUpdateModalOpen(false)}
          onUpdate={handleLiveUpdate}
        />       
          </div>  <Button className="bg-slate-800 hover:bg-black  cursor-pointer rounded-md hover:text-orange-600 font-black uppercase text-[10px] h-12 px-4 ml-2 ">
            save changes
          </Button>
        </div>

        {/* --- BENTO GRID LAYOUT --- */}
        <div className="grid grid-cols-12 gap-8">
          
          {/* SECTION 1: INSPECTION CHECKLIST */}
          <section className="col-span-12 lg:col-span-7 rounded-md bg-white dark:bg-slate-900 p-8  border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center rounded-lg">
                <CheckSquare className="text-orange-600" size={20} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter">Inspection Checklist</h3>
            </div>
            
            <div className="space-y-3">
              <CheckItem icon={<Gauge size={18}/>} label="Engine condition & Performance" id="engine" />
              <CheckItem icon={<Droplet size={18}/>} label="Hydraulic system integrity" id="hydraulic" />
              <CheckItem icon={<Fuel size={18}/>} label="Fuel level check (Min 85%)" id="fuel" />
              <CheckItem icon={<Lightbulb size={18}/>} label="External & Cab Lighting" id="lights" />
              <CheckItem icon={<LucideToolbox size={18}/>} label="Tires/Tracks wear and pressure" id="tires" />
            </div>
          </section>

          {/* SECTION 2: CHARGES & SUMMARY */}
          <section className="col-span-12 lg:col-span-5 flex flex-col gap-8">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 flex items-center justify-center rounded-lg">
                  <CreditCard className="text-slate-900 dark:text-white" size={20} />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tighter">Extra Charges</h3>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Damage Assessment ($)</label>
                  <Input type="number" placeholder="0.00" className="h-14 text-2xl font-black focus:ring-orange-600 bg-slate-50 dark:bg-slate-950 border-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Overtime Hours</label>
                  <div className="flex items-center gap-4">
                    <Input type="number" placeholder="0" className="h-14 text-2xl font-black bg-slate-50 dark:bg-slate-950 border-none" />
                    <span className="font-black text-slate-400 uppercase">HRS</span>
                  </div>
                </div>
              </div>
            </div>

            {/* COST SUMMARY PANEL */}
            <div className="bg-slate-900 p-8 rounded-lg text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                 <CreditCard size={120} />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Financial Summary</h3>
              <div className="space-y-3 mb-8 relative z-10">
                <SummaryRow label="Base Rental (7 Days)" value="$4,200.00" />
                <SummaryRow label="Insurance Premium" value="$350.00" />
                <SummaryRow label="Adjustments" value="+$0.00" highlight />
                
                <div className="border-t border-slate-700 pt-6 mt-6 flex justify-between items-end">
                  <span className="text-sm font-bold uppercase text-slate-400">Grand Total</span>
                  <span className="text-4xl font-black text-orange-500 tracking-tighter">$4,550.00</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-slate-800/50 p-3 rounded uppercase font-bold">
                <Info size={14} className="text-orange-500" /> Invoice will be auto-generated.
              </div>
            </div>
          </section>

          {/* SECTION 3: DAMAGE NOTES & UPLOAD */}
          <section className="col-span-12 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 flex items-center justify-center rounded-lg">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter">Damage Notes & Evidence</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Observation Log</label>
                <Textarea 
                  placeholder="Document scratches, mechanical issues, etc..." 
                  className="min-h-45 bg-slate-50 dark:bg-slate-950 border-none font-medium"
                />
              </div>
              <div className="flex flex-col space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Visual Evidence</label>
                <div className="flex-1 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center justify-center gap-3 p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer group">
                  <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Camera className="text-orange-600" size={20} />
                  </div>
                  <div className="text-center">
                    <p className="font-black text-xs uppercase tracking-tight">Upload Damage Photos</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">PNG, JPG (Max 10MB)</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function CheckItem({ icon, label, id }: { icon: React.ReactNode, label: string, id: string }) {
  return (
    <label htmlFor={id} className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-900/50 rounded-xl group cursor-pointer hover:ring-2 hover:ring-orange-600/20 transition-all">
      <div className="flex items-center gap-4">
        <span className="text-slate-400 group-hover:text-orange-600 transition-colors">{icon}</span>
        <span className="font-bold text-sm text-slate-700 dark:text-slate-300 uppercase tracking-tight">{label}</span>
      </div>
      <Checkbox id={id} className="w-6 h-6 border-2 border-slate-300 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600" />
    </label>
  );
}

function SummaryRow({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) {
  return (
    <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
      <span className="text-slate-500">{label}</span>
      <span className={highlight ? "text-orange-500" : "text-white"}>{value}</span>
    </div>
  );
}