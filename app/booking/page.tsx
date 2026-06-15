"use client";
import React, { useState, useEffect, useTransition, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import NavBar from "@/components/NavBar";
import { fetchAssetByIdAction } from "@/app/actions/assets";
import { createBookingAction } from "@/app/actions/bookings";
import { useFormPersist } from "@/lib/useFormPersist";

const NETWORKS = [
  { id: "voda", name: "M-Pesa", fee: 1500, type: "mobile" },
  { id: "airtel", name: "Airtel Money", fee: 1200, type: "mobile" },
  { id: "tigo", name: "Tigo Pesa", fee: 1300, type: "mobile" },
  { id: "halo", name: "HaloPesa", fee: 1000, type: "mobile" },
  { id: "card", name: "Bank Card", fee: 5000, type: "card" },
];

function BookingContent() {
  const searchParams = useSearchParams();
  const vehicleId = searchParams.get("vehicleId");

  const [asset, setAsset] = useState<any>(null);
  const [assetLoading, setAssetLoading] = useState(true);

  const [step, setStep] = useState<"details" | "payment" | "processing" | "success" | "fail">("details");
  const [selectedNet, setSelectedNet] = useState(NETWORKS[0]);
  const [timeLeft, setTimeLeft] = useState(300);

  const { values: form, set: setForm, clear: clearForm } = useFormPersist(
    "vrs:booking",
    { startDate: "", days: 1, location: "" }
  );
  const startDate = form.startDate;
  const days = form.days;
  const location = form.location;
  const [paymentNumber, setPaymentNumber] = useState("");
  const [bookingRef, setBookingRef] = useState("");

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!vehicleId) { setAssetLoading(false); return; }
    fetchAssetByIdAction(vehicleId).then((result) => {
      setAsset(result);
      setAssetLoading(false);
    });
  }, [vehicleId]);

  useEffect(() => {
    if (step === "success") return;
    const timer = setInterval(() => setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [step]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const dailyRate = asset?.priceDay ?? 0;
  const baseTotal = dailyRate * days;

  const handlePay = () => {
    if (!asset) return;
    setStep("processing");

    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + days);

    startTransition(async () => {
      const res = await createBookingAction({
        assetId: asset.id,
        startDate: start,
        endDate: end,
        totalPrice: baseTotal + selectedNet.fee,
      });

      if (res.success && res.booking) {
        clearForm();
        setBookingRef(res.booking.bookingRef);
        setStep("success");
      } else {
        setStep("fail");
      }
    });
  };

  if (assetLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-orange-600" size={40} />
      </div>
    );
  }

  const specs = asset?.specs ?? {};

  return (
    <div>
      <NavBar />
      <main className="min-h-screen flex flex-col lg:flex-row bg-white dark:bg-slate-950">
        {/* LEFT: ACTION ZONE */}
        <section className="w-full lg:w-3/5 p-8 lg:p-16 border-r border-slate-100 dark:border-slate-800">
          <div className="max-w-xl mx-auto space-y-8">
            <div className="flex justify-between items-center h-10">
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
                <span className="font-mono text-xs font-black text-orange-600">{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* STEP 1: BOOKING DETAILS */}
            {step === "details" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="space-y-1">
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter">Booking Details</h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Step 1 of 2: Deployment Info</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500">Pickup Date</label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setForm({ startDate: e.target.value })}
                      className="h-14 font-bold border-2 focus:ring-orange-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500">Deployment Days</label>
                    <Input
                      type="number"
                      min={1}
                      value={days}
                      onChange={(e) => setForm({ days: Math.max(1, parseInt(e.target.value) || 1) })}
                      className="h-14 font-bold border-2 focus:ring-orange-600"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">Site Location (GPS/Address)</label>
                  <Input
                    placeholder="E.g. Mikocheni B, House 22"
                    value={location}
                    onChange={(e) => setForm({ location: e.target.value })}
                    className="h-14 font-bold border-2 focus:ring-orange-600"
                  />
                </div>

                <Button
                  disabled={!startDate || !location || !asset}
                  onClick={() => setStep("payment")}
                  className="w-full h-16 bg-slate-900 text-white font-black uppercase tracking-widest text-lg"
                >
                  Proceed to Checkout <ChevronRight className="ml-2" />
                </Button>
              </div>
            )}

            {/* STEP 2: PAYMENT */}
            {step === "payment" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-1">
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter text-orange-600">Secure Payment</h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Select Network & Authorize</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {NETWORKS.map((net) => (
                    <button
                      key={net.id}
                      onClick={() => setSelectedNet(net)}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center gap-2 transition-all ${selectedNet.id === net.id ? "border-orange-600 bg-orange-50" : "border-slate-100 dark:border-slate-800"}`}
                    >
                      {net.type === "card" ? <Landmark size={20} /> : <Smartphone size={20} />}
                      <span className="text-[10px] font-black uppercase tracking-tight text-center">{net.name}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">
                    {selectedNet.type === "card" ? "Enter 16-Digit Card Number" : `Enter ${selectedNet.name} Number`}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                      {selectedNet.type === "card" ? <CreditCard size={18} /> : "+255"}
                    </span>
                    <Input
                      placeholder={selectedNet.type === "card" ? "0000 0000 0000 0000" : "7XX XXX XXX"}
                      value={paymentNumber}
                      onChange={(e) => setPaymentNumber(e.target.value)}
                      className="h-16 pl-14 font-black text-xl border-2 focus:ring-orange-600"
                    />
                  </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl space-y-3">
                  <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                    <span>Asset Rental ({days} {days === 1 ? "day" : "days"})</span>
                    <span>{baseTotal.toLocaleString()} TZS</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                    <span>Gateway Fee ({selectedNet.name})</span>
                    <span className="text-orange-600">+{selectedNet.fee.toLocaleString()} TZS</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-black uppercase">Final Payment</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                      {(baseTotal + selectedNet.fee).toLocaleString()} <span className="text-sm">TZS</span>
                    </span>
                  </div>
                </div>

                <Button
                  disabled={!paymentNumber || isPending}
                  onClick={handlePay}
                  className="w-full h-16 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase tracking-widest text-lg shadow-xl"
                >
                  {isPending ? <Loader2 className="animate-spin mr-2" size={20} /> : null}
                  {selectedNet.type === "card" ? "Pay with Card" : "Send Push Prompt"}
                </Button>
              </div>
            )}

            {/* PROCESSING / SUCCESS / FAIL */}
            {(step === "processing" || step === "success" || step === "fail") && (
              <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95">
                {step === "processing" && (
                  <>
                    <Loader2 className="h-16 w-16 text-orange-600 animate-spin" />
                    <h2 className="text-2xl font-black uppercase">Confirm on Phone</h2>
                    <p className="text-slate-500 font-bold uppercase text-xs">
                      A push prompt has been sent to your device. Enter your PIN to finish.
                    </p>
                    <Button variant="ghost" className="uppercase font-black text-[10px]" onClick={() => setStep("payment")}>
                      Cancel
                    </Button>
                  </>
                )}
                {step === "success" && (
                  <>
                    <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter">Booking Confirmed</h2>
                    <p className="text-slate-500 font-bold text-sm uppercase">
                      Ref: {bookingRef}
                    </p>
                    <Button className="bg-slate-900 font-black h-14 w-full uppercase" onClick={() => window.location.href = "/booking/myBooking"}>
                      View My Bookings
                    </Button>
                  </>
                )}
                {step === "fail" && (
                  <>
                    <div className="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center">
                      <CreditCard className="h-12 w-12 text-red-600" />
                    </div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter">Payment Failed</h2>
                    <p className="text-slate-500 font-bold text-sm uppercase">
                      Could not create booking. Please try again.
                    </p>
                    <Button className="bg-slate-900 font-black h-14 w-full uppercase" onClick={() => setStep("payment")}>
                      Try Again
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: ASSET PREVIEW */}
        <section className="w-full lg:w-2/5 bg-slate-900 text-white m-8 lg:p-16 relative overflow-hidden flex flex-col justify-between">
          <Tractor className="absolute -right-20 top-20 text-white/5 rotate-12" size={400} />

          <div className="relative z-10">
            <Badge className="bg-orange-600 text-[10px] font-black uppercase border-none mb-6 p-2">
              Unit ID: #{asset?.id ?? "—"}
            </Badge>
            <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-tight">
              {asset?.name ?? "Select a vehicle"} <br />
              <span className="text-orange-500">{asset?.category ?? ""}</span>
            </h1>
            <p className="text-slate-400 font-bold uppercase text-xs mt-4 flex items-center gap-2">
              <MapPin size={14} className="text-orange-600" /> {asset?.location ?? "—"}
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-[10px] font-black text-slate-500 uppercase">Daily Rate</p>
                <p className="text-lg font-black italic">{(asset?.priceDay ?? 0).toLocaleString()} TZS</p>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-[10px] font-black text-slate-500 uppercase">Total ({days}d)</p>
                <p className="text-lg font-black italic">{baseTotal.toLocaleString()} TZS</p>
              </div>
              {specs.weight && (
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-500 uppercase">Weight</p>
                  <p className="text-lg font-black italic">{specs.weight} {specs.weightUnit ?? "kg"}</p>
                </div>
              )}
              {specs.power && (
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-500 uppercase">Power</p>
                  <p className="text-lg font-black italic">{specs.power} {specs.powerUnit ?? "HP"}</p>
                </div>
              )}
            </div>
            <div className="p-4 bg-orange-600/10 border border-orange-600/20 rounded-2xl flex gap-3">
              <ShieldCheck className="text-orange-500 shrink-0" size={20} />
              <p className="text-[9px] font-bold uppercase text-slate-300 leading-relaxed">
                VRS Guaranteed: This machine has passed a 50-point technical inspection in the last 24 hours.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function BookingPaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-orange-600" size={40} />
      </div>
    }>
      <BookingContent />
    </Suspense>
  );
}
