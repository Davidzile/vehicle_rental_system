"use client";
import { useState, useTransition, Suspense } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Tractor } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useFormPersist } from "@/lib/useFormPersist";
import { authClient } from "@/lib/auth-client";
import { getSessionAction } from "@/app/actions/auth";

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "";

  const { values, set, clear } = useFormPersist("vrs:login", { email: "" });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    startTransition(async () => {
      try {
        const { error } = await authClient.signIn.email({ email, password });
        if (error) {
          toast.error(error.message ?? "Invalid email or password");
          return;
        }

        clear();
        toast.success("Logged in successfully");

        // Determine destination by role
        const session = await getSessionAction();
        const role = (session?.user as any)?.role ?? "CUSTOMER";

        if (redirectTo && !redirectTo.startsWith("/auth")) {
          router.push(redirectTo);
        } else if (role === "ADMIN" || role === "MANAGER" || role === "OPERATOR") {
          router.push("/dashboard");
        } else {
          router.push("/customer");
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
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        <div className="mb-10 text-center md:text-left">
          <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
            <Tractor size={24} className="text-amber-500" />
            <Logo />
          </div>
          <p className="text-zinc-500 uppercase tracking-[0.2em] text-[10px] font-bold">
            let your project done!
          </p>
        </div>

        <div className="border-none border-l-4 border-l-amber-500 bg-zinc-900/80 backdrop-blur-xl text-white rounded-md shadow-2xl p-6">
          <div className="pb-4">
            <h3 className="text-2xl font-bold uppercase tracking-tight">Sign in</h3>
            <div className="h-1 w-12 bg-amber-500 mt-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="david@creative.fleet"
                value={values.email}
                onChange={(e) => set({ email: e.target.value })}
                className="bg-zinc-800/50 border-none h-12 focus-visible:ring-1 focus-visible:ring-amber-500 rounded-md w-full p-3 text-white placeholder:text-zinc-600"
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
                  required
                  placeholder="••••••••••••"
                  className="bg-zinc-800/50 border-none h-12 focus-visible:ring-1 focus-visible:ring-amber-500 rounded-md w-full p-3 pr-12 text-white placeholder:text-zinc-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full cursor-pointer bg-amber-500 rounded-lg hover:bg-amber-600 text-black font-black py-4 uppercase tracking-[0.15em] shadow-lg transition-all active:scale-95 disabled:opacity-60"
            >
              {isPending ? "Signing in..." : "Sign In"}
            </button>

            <p className="text-center text-xs text-zinc-500">
              No account?{" "}
              <Link
                href={`/auth/register${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
                className="text-amber-500 font-bold hover:underline"
              >
                Create one free
              </Link>
            </p>
          </form>
          <Toaster />
        </div>

        <footer className="mt-8 flex flex-col md:flex-row justify-between items-center gap-4 px-2 opacity-60">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Network Secure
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
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
