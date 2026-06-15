"use client";
import { useEffect, useState, useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { updateProfileAction } from "@/app/actions/users";
import { getSessionUserAction } from "@/app/actions/auth";
import { useImageUpload } from "@/lib/useImageUpload";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { User, Lock, Save, CheckCircle2, Shield } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const ROLE_BADGE: Record<string, string> = {
  ADMIN: "bg-red-100 text-red-700",
  MANAGER: "bg-purple-100 text-purple-700",
  OPERATOR: "bg-blue-100 text-blue-700",
  CUSTOMER: "bg-zinc-100 text-zinc-600",
};

export default function DashboardSettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profilePending, startProfileTransition] = useTransition();
  const [passwordPending, startPasswordTransition] = useTransition();
  const { upload, uploading } = useImageUpload();

  useEffect(() => {
    getSessionUserAction().then((u) => {
      const typed = u as any;
      setUser(typed ?? null);
      setName(typed?.name ?? "");
      setPhone(typed?.phone ?? "");
      if (typed?.image) setImagePreview(typed.image);
    });
  }, []);

  const handleProfileSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startProfileTransition(async () => {
      try {
        let finalImageUrl: string | undefined = undefined;
        if (imagePreview && imagePreview.startsWith("blob:")) {
          const inputEl = document.querySelector<HTMLInputElement>('input[type="file"][accept]');
          const file = inputEl?.files?.[0];
          if (file) {
            const uploaded = await upload(file);
            if (uploaded) {
              finalImageUrl = uploaded;
              setImagePreview(uploaded);
            } else {
              toast.error("Image upload failed");
              return;
            }
          }
        } else if (imagePreview && !imagePreview.startsWith("blob:")) {
          finalImageUrl = imagePreview;
        }
        await updateProfileAction({ name, phone, imageUrl: finalImageUrl });
        toast.success("Profile updated successfully");
      } catch {
        toast.error("Failed to update profile");
      }
    });
  };

  const handlePasswordChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    startPasswordTransition(async () => {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });
      if (error) {
        toast.error((error as any).message ?? "Failed to change password");
      } else {
        toast.success("Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    });
  };

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="p-3 sm:p-5 lg:p-8 max-w-6xl mx-auto space-y-5">
      <Toaster />

      {/* Page header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter">Settings</h1>
        <p className="text-slate-500 text-sm font-medium mt-1">Manage your account and preferences</p>
      </div>

      {/* User badge — full width, right below header */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 sm:p-6 flex items-center gap-4 shadow-sm">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-orange-600 flex items-center justify-center font-black text-xl text-white shrink-0 overflow-hidden">
          {imagePreview && !imagePreview.startsWith("blob:") ? (
            <img src={imagePreview} alt={user?.name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0">
          <p className="font-black text-lg uppercase tracking-tight truncate">{user?.name ?? "—"}</p>
          <p className="text-sm text-zinc-400 font-medium truncate">{user?.email ?? "—"}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <Shield size={12} className="text-orange-600 shrink-0" />
            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${ROLE_BADGE[user?.role] ?? "bg-zinc-100 text-zinc-600"}`}>
              {user?.role ?? "CUSTOMER"}
            </span>
          </div>
        </div>
      </div>

      {/* Two-column layout: stacked on mobile, side-by-side on large screens */}
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-8 items-start">

        {/* ── LEFT COLUMN: Profile photo + personal info form ── */}
        <form
          onSubmit={handleProfileSave}
          className="w-full lg:w-[360px] xl:w-[420px] shrink-0 min-w-0 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 sm:p-6 space-y-5 shadow-sm"
        >
          <h2 className="font-black uppercase tracking-tight text-base flex items-center gap-2">
            <User size={18} className="text-orange-600" /> Personal Information
          </h2>

          <ImageUpload value={imagePreview} onChange={setImagePreview} label="Profile Photo" circle />

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">Email Address</label>
              <input
                value={user?.email ?? ""}
                disabled
                className="w-full bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium text-zinc-400 cursor-not-allowed"
              />
              <p className="text-[10px] text-zinc-400 mt-1">Contact support to change your email.</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={profilePending || uploading}
            className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest px-5 py-3 rounded-md transition-all disabled:opacity-60 cursor-pointer"
          >
            <Save size={14} />
            {profilePending || uploading ? "Saving..." : "Save Changes"}
          </button>
        </form>

        {/* ── RIGHT COLUMN: Change password form ── */}
        <div className="flex-1 w-full min-w-0">
          <form
            onSubmit={handlePasswordChange}
            className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 sm:p-6 space-y-5 shadow-sm"
          >
            <h2 className="font-black uppercase tracking-tight text-base flex items-center gap-2">
              <Lock size={18} className="text-orange-600" /> Change Password
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={passwordPending}
              className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-700 text-white font-black text-[10px] uppercase tracking-widest px-5 py-3 rounded-md transition-all disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 size={14} />
              {passwordPending ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
