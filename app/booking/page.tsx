"use client";
import React, { useState, useEffect } from "react";
import {
  Tractor,
  MapPin,
  Timer,
  Smartphone,
  CreditCard,
  Loader2,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  Info,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import NavBar from "@/components/NavBar";

const NETWORKS = [
  { id: "voda", name: "M-Pesa", fee: 1500, type: "mobile" },
  { id: "airtel", name: "Airtel Money", fee: 1200, type: "mobile" },
  { id: "tigo", name: "Tigo Pesa", fee: 1300, type: "mobile" },
  { id: "halo", name: "HaloPesa", fee: 1000, type: "mobile" },
  { id: "card", name: "Bank Card", fee: 5000, type: "card" },
];

export default function BookingPaymentPage() {
  const [step, setStep] = useState<
    "details" | "payment" | "processing" | "success" | "fail"
  >("details");
  const [selectedNet, setSelectedNet] = useState(NETWORKS[0]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 Minutes

  // Timer logic
  useEffect(() => {
    if (step === "success") return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const baseTotal = 450000;

  return (
    <div>
      <NavBar />
      <main className="min-h-screen flex flex-col lg:flex-row bg-white dark:bg-slate-950 ">
        {/* LEFT SIDE: ACTION ZONE */}
        <section className="w-full lg:w-3/5 p-8 lg:p-16 border-r border-slate-100 dark:border-slate-800">
          <div className="max-w-xl mx-auto space-y-8">
            <div className="flex justify-between items-center h-10">
              {/* BACK BUTTON: Only visible on Payment step */}
              {step === "payment" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="font-black text-[10px] uppercase tracking-widest"
                  onClick={() => setStep("details")}
                >
                  <ArrowLeft size={14} className="mr-2" /> Change Details
                </Button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-full border border-orange-200">
                <Timer size={14} className="text-orange-600" />
                <span className="font-mono text-xs font-black text-orange-600">
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>

            {/* --- STEP 1: LOGISTICS DETAILS --- */}
            {step === "details" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="space-y-1">
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter">
                    Booking Details
                  </h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    Step 1 of 2: Deployment Info
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500">
                      Pickup Date
                    </label>
                    <Input
                      type="date"
                      className="h-14 font-bold border-2 focus:ring-orange-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500">
                      Deployment Days
                    </label>
                    <Input
                      type="number"
                      defaultValue="1"
                      className="h-14 font-bold border-2 focus:ring-orange-600"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">
                    Site Location (GPS/Address)
                  </label>
                  <Input
                    placeholder="E.g. Mikocheni B, House 22"
                    className="h-14 font-bold border-2 focus:ring-orange-600"
                  />
                </div>

                <Button
                  onClick={() => setStep("payment")}
                  className="w-full h-16 bg-slate-900 text-white font-black uppercase tracking-widest text-lg"
                >
                  Proceed to Checkout <ChevronRight className="ml-2" />
                </Button>
              </div>
            )}

            {/* --- STEP 2: PAYMENT INTEGRATION --- */}
            {step === "payment" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-1">
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter text-orange-600">
                    Secure Payment
                  </h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    Select Network & Authorize
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {NETWORKS.map((net) => (
                    <button
                      key={net.id}
                      onClick={() => setSelectedNet(net)}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center gap-2 transition-all ${selectedNet.id === net.id ? "border-orange-600 bg-orange-50" : "border-slate-100 dark:border-slate-800"}`}
                    >
                      {net.type === "card" ? (
                        <Landmark size={20} />
                      ) : (
                        <Smartphone size={20} />
                      )}
                      <span className="text-[10px] font-black uppercase tracking-tight text-center">
                        {net.name}
                      </span>
                    </button>
                  ))}
                </div>

                {/* DYNAMIC INPUT FIELD */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">
                    {selectedNet.type === "card"
                      ? "Enter 16-Digit Card Number"
                      : `Enter ${selectedNet.name} Number`}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                      {selectedNet.type === "card" ? (
                        <CreditCard size={18} />
                      ) : (
                        "+255"
                      )}
                    </span>
                    <Input
                      placeholder={
                        selectedNet.type === "card"
                          ? "0000 0000 0000 0000"
                          : "7XX XXX XXX"
                      }
                      className="h-16 pl-14 font-black text-xl border-2 focus:ring-orange-600"
                    />
                  </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl space-y-3">
                  <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                    <span>Asset Rental</span>
                    <span>{baseTotal.toLocaleString()} TZS</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                    <span>Gateway Fee ({selectedNet.name})</span>
                    <span className="text-orange-600">
                      +{selectedNet.fee.toLocaleString()} TZS
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-black uppercase">
                      Final Payment
                    </span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                      {(baseTotal + selectedNet.fee).toLocaleString()}{" "}
                      <span className="text-sm">TZS</span>
                    </span>
                  </div>
                </div>

                <Button
                  onClick={() => setStep("processing")}
                  className="w-full h-16 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase tracking-widest text-lg shadow-xl"
                >
                  {selectedNet.type === "card"
                    ? "Pay with Card"
                    : "Send Push Prompt"}
                </Button>
              </div>
            )}

            {/* PROCESSING STATE */}
            {(step === "processing" ||
              step === "success" ||
              step === "fail") && (
              <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95">
                {step === "processing" && (
                  <>
                    <Loader2 className="h-16 w-16 text-orange-600 animate-spin" />
                    <h2 className="text-2xl font-black uppercase">
                      Confirm on Phone
                    </h2>
                    <p className="text-slate-500 font-bold uppercase text-xs">
                      A push prompt has been sent to your device. Enter your PIN
                      to finish.
                    </p>
                    <Button
                      variant="ghost"
                      className="uppercase font-black text-[10px]"
                      onClick={() => setStep("payment")}
                    >
                      Cancel
                    </Button>
                  </>
                )}
                {step === "success" && (
                  <>
                    <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter">
                      Booking Confirmed
                    </h2>
                    <p className="text-slate-500 font-bold text-sm uppercase">
                      Asset Reserved: #VRS-990
                    </p>
                    <Button className="bg-slate-900 font-black h-14 w-full uppercase">
                      View My Assets
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT SIDE: ASSET PREVIEW (Fixed Position) */}
        <section className="w-full lg:w-2/5 bg-slate-900 text-white m-8 lg:p-16 relative overflow-hidden flex flex-col justify-between">
          <Tractor
            className="absolute -right-20 top-20 text-white/5 rotate-12"
            size={400}
          />

          <div className="relative z-10">
            <Badge className="bg-orange-600 text-[10px] font-black uppercase border-none mb-6 p-2">
              Unit ID: #XC-9442
            </Badge>
            <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-tight">
              CAT 320 Next Gen <br />{" "}
              <span className="text-orange-500">Excavator</span>
            </h1>
            <p className="text-slate-400 font-bold uppercase text-xs mt-4 flex items-center gap-2">
              <MapPin size={14} className="text-orange-600" /> Current Location:
              Dar es Salaam Yard
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-[10px] font-black text-slate-500 uppercase">
                  Load Capacity
                </p>
                <p className="text-lg font-black italic">20,300 KG</p>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-[10px] font-black text-slate-500 uppercase">
                  Power
                </p>
                <p className="text-lg font-black italic">129 kW</p>
              </div>
            </div>
            <div className="p-4 bg-orange-600/10 border border-orange-600/20 rounded-2xl flex gap-3">
              <ShieldCheck className="text-orange-500 shrink-0" size={20} />
              <p className="text-[9px] font-bold uppercase text-slate-300 leading-relaxed">
                VRS Guaranteed: This machine has passed a 50-point technical
                inspection in the last 24 hours.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
