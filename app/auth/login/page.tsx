"use client";
import React, { useState, useTransition } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Tractor } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function Page() {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const msg = data?.error || "Login failed";
          toast.error(msg);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (data?.success) {
          toast.success("Logged in successfully");
          // navigate after a short delay so toast is visible
          setTimeout(() => router.push("/dashboard"), 400);
        } else {
          toast.error(data?.error || "Login failed");
        }
      } catch (err) {
        console.error(err);
        toast.error("Login failed");
      }
    });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-zinc-950">
      <div className="absolute inset-0 z-0">
        <img
          src="/tankers.jpg"
          className="w-full h-full object-cover grayscale opacity-100"
          alt="Industrial machinery"
        />
        <div className="absolute inset-0 bg-linear-to-br from-zinc-950/90 via-zinc-900/70 to-transparent" />
      </div>

      <motion.main
        initial={{ y: 10 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 2 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        <div className="mb-10 text-center md:text-left">
          <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
            <Tractor size={24} className="text-amber-500" />
            <Logo/>
          </div>
          <p className="text-zinc-500 uppercase tracking-[0.2em] text-[10px] font-bold">
            let your project done !
          </p>
        </div>

        <div className="border-none border-l-4 border-l-amber-500 bg-zinc-900/80 backdrop-blur-xl text-white rounded-md shadow-2xl p-4">
          <div className="pb-4">
            <h3 className="text-2xl font-bold uppercase tracking-tight">
              Sign in
            </h3>
            <div className="h-1 w-12 bg-amber-500" />
          </div>

          <div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="david@creative.fleet"
                  className="bg-zinc-800/50 border-none h-12  focus-visible:ring-1 focus-visible:ring-amber-500 rounded-md w-full p-2"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Password
                  </label>
                  <Link
                    href="/support"
                    className="text-[10px] font-bold text-amber-500 hover:underline uppercase tracking-widest"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="••••••••••••"
                    className="bg-zinc-800/50 border-none h-12 focus-visible:ring-1 focus-visible:ring-amber-500 rounded-md w-full p-2 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-black"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={isPending as unknown as boolean}
                className="w-full cursor-pointer bg-amber-500 rounded-lg hover:bg-amber-600 text-black font-black py-6  uppercase tracking-[0.15em] shadow-lg transition-transform active:scale-95"
              >
                {isPending ? "Logging in..." : "Login"}
              </button>
              <Toaster />
            </form>
          </div>
        </div>

        <footer className="mt-8 flex flex-col md:flex-row justify-between items-center gap-4 px-2 opacity-60">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Network Secure
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Node 12-B
              </span>
            </div>
          </div>
          <Link
            href="/support"
            className="text-[10px] font-bold text-zinc-400 hover:text-amber-500 uppercase tracking-widest underline decoration-amber-500/30"
          >
            Technical Support
          </Link>
        </footer>
      </motion.main>

      <div className="hidden lg:block absolute top-1 text-white/5 font-black text-[12rem] leading-none pointer-events-none select-none font-mono">
        @Dav~Daz
      </div>
    </div>
  );
}
