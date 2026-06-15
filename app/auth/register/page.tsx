"use client";
import React, { useActionState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { signUpAction } from "@/app/actions/register";
import { AlertCircle, Loader2 } from "lucide-react";
import InputError from "@/components/InputError";
import Link from "next/link";
import { useFormPersist } from "@/lib/useFormPersist";

const RegisterPage = () => {
  const [state, formAction] = useActionState(signUpAction, null);
  const [isPending, startTransition] = useTransition();

  const { values, set } = useFormPersist("vrs:register", {
    name: "",
    email: "",
    phone: "",
  });

  const handleFormSubmit = async (formData: FormData) => {
    startTransition(() => {
      formAction(formData);
    });
  };
  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-50 p-4 md:p-8">
      <Card className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden border-none shadow-2xl">
        
        {/* Left Section: Industrial Branding */}
        <div className="hidden lg:flex lg:col-span-5 bg-zinc-900 relative p-8 lg:p-12 flex-col justify-between text-white">
          <div className="relative z-10">
            <div className="inline-flex px-3 py-1 bg-amber-500 text-black text-[10px] font-bold uppercase tracking-widest rounded mb-8">
              Portal Access
            </div>
            <h1 className="text-4xl lg:text-5xl font-black leading-tight uppercase mb-6 tracking-tighter">
              Build with <br />
              <span className="text-slate-500">
                Daz <span className="text-amber-500">Fleet</span>
              </span>{" "}
              Integrity.
            </h1>
            <p className="text-zinc-400 text-lg max-w-md leading-relaxed">
              Register to manage your industrial fleet, track site deliveries,
              and access priority heavy-duty support 24/7.
            </p>
          </div>

          <div className="relative z-10 mt-12 grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 backdrop-blur-md rounded-lg border border-white/10">
              <div className="h-2 w-8 bg-amber-50 mb-3" />
              <h3 className="font-bold text-sm uppercase tracking-wide">Fleet Access</h3>
              <p className="text-zinc-500 text-xs">Direct rental pipeline</p>
            </div>
            <div className="p-4 bg-white/5 backdrop-blur-md rounded-lg border border-white/10">
              <div className="h-2 w-8 bg-amber-50 mb-3" />
              <h3 className="font-bold text-sm uppercase tracking-wide">Site Secure</h3>
              <p className="text-zinc-500 text-xs">Tier-1 safety protocols</p>
            </div>
          </div>

          <div className="absolute inset-0 opacity-20 grayscale pointer-events-none">
            <Image
              src="/oneBull.jpg"
              alt="Background"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Right Section: Form */}
        <CardContent className="lg:col-span-7 p-8 lg:p-16 bg-white flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-10">
              <h2 className="text-3xl font-black text-zinc-900 uppercase tracking-tight mb-2">
                Create Account
              </h2>
              <div className="w-12 h-1.5 bg-amber-500"></div>
            </div>

            <form className="space-y-5" action={handleFormSubmit}>
              {/* Global Error Message */}
              {state?.message && (
                <div className="p-3 rounded bg-red-50 border border-red-200 flex items-center gap-2 text-red-600 text-xs font-bold uppercase">
                  <AlertCircle size={16} />
                  {state.message}
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Full Name</Label>
                <Input
                  placeholder="David Leonard"
                  className={`bg-zinc-50 border-zinc-200 ${state?.errors?.name ? "border-red-500" : ""}`}
                  name="name"
                  value={values.name}
                  onChange={(e) => set({ name: e.target.value })}
                  disabled={isPending}
                />
                <InputError message={state?.errors?.name} />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Email Address</Label>
                <Input
                  type="email"
                  name="email"
                  placeholder="user@creative.com"
                  className={`bg-zinc-50 border-zinc-200 ${state?.errors?.email ? "border-red-500" : ""}`}
                  value={values.email}
                  onChange={(e) => set({ email: e.target.value })}
                  disabled={isPending}
                />
                <InputError message={state?.errors?.email} />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Phone Number</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-zinc-200 bg-zinc-100 text-zinc-500 text-sm font-bold">
                    +255
                  </span>
                  <Input
                    className={`rounded-l-none bg-zinc-50 border-zinc-200 ${state?.errors?.phone ? "border-red-500" : ""}`}
                    placeholder="000-000-000"
                    name="phone"
                    value={values.phone}
                    onChange={(e) => set({ phone: e.target.value })}
                    disabled={isPending}
                  />
                </div>
                <InputError message={state?.errors?.phone} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Password</Label>
                  <Input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    className={`bg-zinc-50 border-zinc-200 ${state?.errors?.password ? "border-red-500" : ""}`}
                    disabled={isPending}
                  />
                  <InputError message={state?.errors?.password} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Confirm</Label>
                  <Input
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    className={`bg-zinc-50 border-zinc-200 ${state?.errors?.confirmPassword ? "border-red-500" : ""}`}
                    disabled={isPending}
                  />
                  <InputError message={state?.errors?.confirmPassword} />
                </div>
              </div>

              {/* Submit Button using isPending from useActionState */}
              <Button
                type="submit"
                disabled={isPending}
                className="w-full cursor-pointer bg-slate-900 hover:scale-[1.02] text-white font-bold uppercase tracking-[0.1rem] py-6 shadow-xl rounded-lg transition-transform"
              >
                {isPending ? <Loader2 className="animate-spin" /> : "Create Account"}
              </Button>

              <p className="text-center text-[11px] text-zinc-500 leading-relaxed">
                By creating an account, you agree to our{" "}
                 <Link href="/terms" className="text-zinc-900 font-bold hover:underline">Terms</Link> and <Link href="/privacy" className="text-zinc-900 font-bold hover:underline">Privacy Policy</Link>.
              </p>

              <Separator className="my-8" />

              <p className="text-center text-sm text-zinc-600">
                Already have an account?
                <a className="text-amber-600 font-bold uppercase tracking-wider ml-2 hover:text-amber-700 transition-colors" href="/auth/login">
                  Sign In
                </a>
              </p>
            </form>
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default RegisterPage;