"use client";
import { useEffect, useState, useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { updateProfileAction } from "@/app/actions/users";
import { getSessionUserAction } from "@/app/actions/auth";
import { useImageUpload } from "@/lib/useImageUpload";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { User, Lock, Save, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export default function ProfilePage() {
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

  const handleProfileSave = (e: React.FormEvent) => {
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

  const handlePasswordChange = (e: React.FormEvent) => {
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
        toast.error(error.message ?? "Failed to change password");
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
    <div className="space-y-8 max-w-2xl">
      <Toaster />
      <div>
        <h1 className="text-3xl font-black uppercase italic tracking-tighter">My Profile</h1>
        <p className="text-slate-500 text-sm font-medium mt-1">
          Manage your account information
        </p>
      </div>

      {/* Avatar */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-orange-600 flex items-center justify-center font-black text-xl text-white shrink-0 overflow-hidden">
          {imagePreview && !imagePreview.startsWith("blob:") ? (
            <img src={imagePreview} alt={user?.name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div>
          <p className="font-black text-lg uppercase tracking-tight">{user?.name ?? "—"}</p>
          <p className="text-sm text-zinc-400 font-medium">{user?.email ?? "—"}</p>
          <span className="mt-1 inline-block text-[9px] font-black uppercase tracking-widest bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
            {user?.role ?? "CUSTOMER"}
          </span>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleProfileSave} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 space-y-5">
        <h2 className="font-black uppercase tracking-tight text-base flex items-center gap-2">
          <User size={18} className="text-orange-600" /> Personal Information
        </h2>

        <ImageUpload value={imagePreview} onChange={setImagePreview} label="Profile Photo" />

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">
              Full Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">
              Phone Number
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">
              Email Address
            </label>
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
          className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest px-5 py-3 rounded-md transition-all disabled:opacity-60 cursor-pointer"
        >
          <Save size={14} />
          {profilePending || uploading ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {/* Password form */}
      <form onSubmit={handlePasswordChange} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 space-y-5">
        <h2 className="font-black uppercase tracking-tight text-base flex items-center gap-2">
          <Lock size={18} className="text-orange-600" /> Change Password
        </h2>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">
              New Password
            </label>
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
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">
              Confirm New Password
            </label>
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
          className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-700 text-white font-black text-[10px] uppercase tracking-widest px-5 py-3 rounded-md transition-all disabled:opacity-60 cursor-pointer"
        >
          <CheckCircle2 size={14} />
          {passwordPending ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
