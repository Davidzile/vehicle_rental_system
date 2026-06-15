"use client";
import { useEffect, useState, useMemo, useTransition } from "react";
import {
  fetchUsersAction,
  deleteUserAction,
  createStaffUserAction,
  resetUserPasswordAction,
} from "@/app/actions/users";
import {
  Users, Trash2, Plus, X, KeyRound,
  ShieldAlert, UserCog, Truck, UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { format } from "date-fns";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  emailVerified: boolean;
  createdAt: Date | string;
  image?: string | null;
};

const PAGE_SIZE = 10;

const ROLE_STYLE: Record<string, string> = {
  ADMIN: "bg-red-100 text-red-700 border-red-200",
  MANAGER: "bg-purple-100 text-purple-700 border-purple-200",
  OPERATOR: "bg-blue-100 text-blue-700 border-blue-200",
  CUSTOMER: "bg-zinc-100 text-zinc-600 border-zinc-200",
};

const ROLE_ICON: Record<string, React.ReactNode> = {
  ADMIN: <ShieldAlert size={11} />,
  MANAGER: <UserCog size={11} />,
  OPERATOR: <Truck size={11} />,
  CUSTOMER: <UserCheck size={11} />,
};

// Defined outside component to prevent remount on re-render
function FormField({
  label, type = "text", required, value, onChange, placeholder,
}: {
  label: string; type?: string; required?: boolean;
  value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string;
}) {
  return (
    <div>
      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">{label}</label>
      <input
        type={type} required={required} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
      />
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [pwdTarget, setPwdTarget] = useState<User | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const [isPending, startTransition] = useTransition();
  const [deletePending, startDeleteTransition] = useTransition();
  const [pwdPending, startPwdTransition] = useTransition();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "MANAGER" as "MANAGER" | "OPERATOR" });
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdError, setPwdError] = useState("");

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  useEffect(() => {
    fetchUsersAction().then((data) => { setUsers(data as unknown as User[]); setLoading(false); });
  }, []);

  const filteredUsers = useMemo(() =>
    users.filter((u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role.toLowerCase().includes(searchQuery.toLowerCase())
    ), [users, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pagedUsers = filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    startDeleteTransition(async () => {
      try {
        await deleteUserAction(target.id);
        setUsers((prev) => prev.filter((u) => u.id !== target.id));
        toast.success("User deleted");
      } catch { toast.error("Failed to delete user"); }
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createStaffUserAction(form);
        toast.success(`${form.role} account created`);
        setShowCreate(false);
        setForm({ name: "", email: "", phone: "", password: "", role: "MANAGER" });
        const data = await fetchUsersAction();
        setUsers(data as unknown as User[]);
      } catch (err: any) { toast.error(err?.message ?? "Failed to create user"); }
    });
  };

  const handleResetPwd = () => {
    setPwdError("");
    if (!newPwd || !confirmPwd) { setPwdError("Both fields are required."); return; }
    if (newPwd !== confirmPwd) { setPwdError("Passwords do not match."); return; }
    if (newPwd.length < 8) { setPwdError("Minimum 8 characters."); return; }
    const userId = pwdTarget!.id;
    startPwdTransition(async () => {
      try {
        await resetUserPasswordAction(userId, newPwd);
        toast.success(`Password reset for ${pwdTarget!.name}`);
        setPwdTarget(null); setNewPwd(""); setConfirmPwd("");
      } catch { setPwdError("Failed to reset password"); }
    });
  };

  const counts = {
    total: users.length,
    admins: users.filter((u) => u.role === "ADMIN").length,
    managers: users.filter((u) => u.role === "MANAGER").length,
    operators: users.filter((u) => u.role === "OPERATOR").length,
    customers: users.filter((u) => u.role === "CUSTOMER").length,
  };

  return (
    <div className="space-y-6">
      <Toaster />

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">User Management</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Manage all system accounts and permissions</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-md transition-all cursor-pointer"
        >
          <Plus size={14} /> Add Staff User
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Total", value: counts.total, cls: "text-zinc-700", icon: <Users size={16} /> },
          { label: "Admins", value: counts.admins, cls: "text-red-600", icon: <ShieldAlert size={16} /> },
          { label: "Managers", value: counts.managers, cls: "text-purple-600", icon: <UserCog size={16} /> },
          { label: "Operators", value: counts.operators, cls: "text-blue-600", icon: <Truck size={16} /> },
          { label: "Customers", value: counts.customers, cls: "text-zinc-500", icon: <UserCheck size={16} /> },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-4 text-center shadow-sm">
            <div className={`flex justify-center mb-1 ${s.cls}`}>{s.icon}</div>
            <p className={`text-2xl font-black ${s.cls}`}>{s.value}</p>
            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <input
          placeholder="Search by name, email or role..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg pl-4 pr-10 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-16 text-center font-black uppercase text-sm text-zinc-400">Loading users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  {["User", "Email", "Phone", "Role", "Joined", "Actions"].map((h) => (
                    <th key={h} className="text-left px-5 py-4 text-[9px] font-black uppercase tracking-widest text-zinc-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
                {pagedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center font-black text-xs text-orange-600 shrink-0 overflow-hidden">
                          {u.image ? <img src={u.image} alt={u.name} className="w-full h-full object-cover" /> : u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-zinc-500">{u.email}</td>
                    <td className="px-5 py-4 text-zinc-500">{u.phone || "—"}</td>
                    <td className="px-5 py-4">
                      <Badge className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 w-fit border ${ROLE_STYLE[u.role] ?? "bg-zinc-100 text-zinc-600 border-zinc-200"}`}>
                        {ROLE_ICON[u.role]}
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-zinc-400 text-xs">
                      {format(new Date(u.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setPwdTarget(u); setNewPwd(""); setConfirmPwd(""); setPwdError(""); }}
                          title="Reset password"
                          className="text-blue-500 hover:text-blue-700 transition-colors p-1 rounded hover:bg-blue-50"
                        >
                          <KeyRound size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          disabled={deletePending || u.role === "ADMIN"}
                          title={u.role === "ADMIN" ? "Cannot delete admin" : "Delete user"}
                          className="text-red-400 hover:text-red-600 disabled:opacity-30 transition-colors p-1 rounded hover:bg-red-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredUsers.length === 0 && !loading && (
              <div className="p-12 text-center text-zinc-400 font-black uppercase tracking-tight">No users found</div>
            )}

            {filteredUsers.length > 0 && (
              <div className="border-t border-zinc-100 dark:border-zinc-800 px-4">
                <PaginationBar page={page} totalPages={totalPages} onChange={setPage} totalItems={filteredUsers.length} itemsPerPage={PAGE_SIZE} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete confirm modal */}
      <ConfirmModal
        open={!!deleteTarget}
        title="Delete User"
        message={`This will permanently delete "${deleteTarget?.name}" and all their data. This cannot be undone.`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deletePending}
      />

      {/* Password reset dialog */}
      <Dialog open={!!pwdTarget} onOpenChange={() => setPwdTarget(null)}>
        <DialogContent className="sm:max-w-sm border-t-8 border-blue-600">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-2 bg-blue-100 rounded"><KeyRound className="text-blue-600" size={18} /></div>
              <DialogTitle className="text-xl font-black uppercase tracking-tighter">Reset Password</DialogTitle>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {pwdTarget?.name} — {pwdTarget?.email}
            </p>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">New Password <span className="text-red-500">*</span></Label>
              <Input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Min 8 characters" className="font-bold" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Confirm Password <span className="text-red-500">*</span></Label>
              <Input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Repeat password" className="font-bold" />
            </div>
            {pwdError && <p className="text-xs text-red-600 font-bold">{pwdError}</p>}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPwdTarget(null)} className="font-bold uppercase text-[10px]">Cancel</Button>
            <Button onClick={handleResetPwd} disabled={pwdPending} className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest px-6 disabled:opacity-60">
              {pwdPending ? "Saving..." : "Reset Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create staff modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <form onSubmit={handleCreate} className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black uppercase tracking-tight text-lg">Add Staff User</h3>
              <button type="button" onClick={() => setShowCreate(false)} className="text-zinc-400 hover:text-zinc-700 cursor-pointer"><X size={20} /></button>
            </div>
            <FormField label="Full Name" required value={form.name} onChange={set("name")} />
            <FormField label="Email" type="email" required value={form.email} onChange={set("email")} />
            <FormField label="Phone" required value={form.phone} onChange={set("phone")} />
            <FormField label="Password" type="password" required value={form.password} onChange={set("password")} />
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1.5">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as "MANAGER" | "OPERATOR" }))}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="MANAGER">Manager</option>
                <option value="OPERATOR">Operator</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={isPending} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] uppercase tracking-widest py-3 rounded-md transition-all disabled:opacity-60 cursor-pointer">
                {isPending ? "Creating..." : "Create Account"}
              </button>
              <button type="button" onClick={() => setShowCreate(false)} className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-black text-[10px] uppercase tracking-widest py-3 rounded-md transition-all cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
