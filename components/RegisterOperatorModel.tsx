"use client";
import { useState } from "react";
import { createOperatorWithAccountAction } from "@/app/actions/operators";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserPlus, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";

type Operator = {
  id: number | string;
  name: string;
  badgeId: string;
  email?: string | null;
  currentAssetId?: string | null;
};

interface RegisterOperatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (op: Operator) => void;
}

// Defined outside the component so React never re-mounts it on re-render
function Field({
  label,
  type = "text",
  placeholder,
  required,
  value,
  onChange,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="font-bold rounded-md h-9 text-sm"
      />
    </div>
  );
}

export function RegisterOperatorModal({ isOpen, onClose, onSave }: RegisterOperatorModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExtra, setShowExtra] = useState(false);

  const empty = {
    name: "", email: "", password: "", confirmPassword: "", phone: "",
    badgeId: "", nationalId: "", licenseNumber: "", licenseExpiry: "",
    experienceYears: "", emergencyContact: "", emergencyPhone: "", address: "",
  };
  const [form, setForm] = useState(empty);

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleCreate = async () => {
    setError(null);
    if (!form.name || !form.email || !form.password || !form.phone || !form.badgeId) {
      setError("Name, email, password, phone, and Badge ID are required.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await createOperatorWithAccountAction({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        badgeId: form.badgeId,
        nationalId: form.nationalId || undefined,
        licenseNumber: form.licenseNumber || undefined,
        licenseExpiry: form.licenseExpiry || undefined,
        experienceYears: form.experienceYears ? parseInt(form.experienceYears) : undefined,
        emergencyContact: form.emergencyContact || undefined,
        emergencyPhone: form.emergencyPhone || undefined,
        address: form.address || undefined,
      });

      if (res?.success) {
        onSave?.(res.operator as unknown as Operator);
        setForm(empty);
        setShowExtra(false);
        onClose?.();
      } else {
        setError(res?.error ?? "Failed to create operator");
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl border-t-8 border-slate-900 rounded-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-100 rounded-md">
              <UserPlus className="text-slate-900" size={20} />
            </div>
            <div>
              <DialogTitle className="text-xl font-black uppercase tracking-tighter">
                Authorize New Operator
              </DialogTitle>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Creates a login account + operator profile
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Section 1: Account credentials */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-3 flex items-center gap-1">
              <ShieldCheck size={12} /> Account Credentials
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field label="Full Name" required value={form.name} onChange={set("name")} placeholder="e.g. Kassim Majaliwa" />
              </div>
              <Field label="Email Address" type="email" required value={form.email} onChange={set("email")} placeholder="operator@company.com" />
              <Field label="Phone Number" type="tel" required value={form.phone} onChange={set("phone")} placeholder="+255 712 345 678" />
              <Field label="Password" type="password" required value={form.password} onChange={set("password")} placeholder="Min 8 characters" />
              <Field label="Confirm Password" type="password" required value={form.confirmPassword} onChange={set("confirmPassword")} placeholder="Repeat password" />
            </div>
          </div>

          {/* Section 2: Operator identification */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">
              Operator Identification
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Badge ID" required value={form.badgeId} onChange={set("badgeId")} placeholder="OP-990" />
              <Field label="National ID" value={form.nationalId} onChange={set("nationalId")} placeholder="NIN-XXXXXXX" />
            </div>
          </div>

          {/* Section 3: License & Experience — collapsible */}
          <div>
            <button
              type="button"
              onClick={() => setShowExtra(!showExtra)}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showExtra ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              Additional Details (License, Emergency, Address)
            </button>

            {showExtra && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="License Number" value={form.licenseNumber} onChange={set("licenseNumber")} placeholder="DL-XXXXXXXXX" />
                  <Field label="License Expiry Date" type="date" value={form.licenseExpiry} onChange={set("licenseExpiry")} />
                  <Field label="Years of Experience" type="number" value={form.experienceYears} onChange={set("experienceYears")} placeholder="e.g. 5" />
                  <Field label="Address" value={form.address} onChange={set("address")} placeholder="Street, City" />
                  <Field label="Emergency Contact Name" value={form.emergencyContact} onChange={set("emergencyContact")} placeholder="Full name" />
                  <Field label="Emergency Contact Phone" value={form.emergencyPhone} onChange={set("emergencyPhone")} placeholder="+255 ..." />
                </div>
              </div>
            )}
          </div>

          {/* Permission notice */}
          <div className="p-4 bg-orange-50 border border-orange-100 rounded-md">
            <p className="text-[10px] font-bold text-orange-800 uppercase flex items-center gap-2">
              <ShieldCheck size={14} /> Permission Level: Operator (Restricted)
            </p>
            <p className="text-[9px] text-orange-600 mt-1">
              Operators can log in, submit daily inspections, and manage their own profile. They cannot delete assets or modify fleet specifications.
            </p>
          </div>
        </div>

        <DialogFooter className="bg-slate-50 -mx-6 -mb-6 p-6 flex-col sm:flex-row gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="font-bold hover:bg-amber-200 rounded-md cursor-pointer uppercase text-[10px]"
          >
            Cancel
          </Button>
          <div className="flex items-center gap-3 flex-wrap">
            {error && (
              <p className="text-xs text-red-600 font-bold">{error}</p>
            )}
            <Button
              disabled={loading}
              onClick={handleCreate}
              className="bg-slate-900 hover:bg-black rounded-md text-white font-black uppercase cursor-pointer text-[10px] tracking-widest h-10 px-6"
            >
              {loading ? "Creating Account…" : "Create Operator Account"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
