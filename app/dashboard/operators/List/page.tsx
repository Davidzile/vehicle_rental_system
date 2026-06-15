"use client";
import React, { useEffect, useState, useMemo, useTransition } from "react";
import {
  UserPlus, Search, Trash2, Edit3, HardHat, IdCard,
  Filter, KeyRound, ToggleLeft, ToggleRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RegisterOperatorModal } from "@/components/RegisterOperatorModel";
import {
  fetchOperatorsAction,
  deleteOperatorAction,
  resetOperatorPasswordAction,
  updateOperatorStatusAction,
} from "@/app/actions/operators";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const PAGE_SIZE = 10;

type Operator = {
  id: number;
  name: string;
  badgeId: string;
  status: string;
  email?: string | null;
  phone?: string | null;
  userId?: string | null;
  currentAssetId: string | null;
  currentAsset?: { id: string; name?: string } | null;
  licenseNumber?: string | null;
  experienceYears?: number | null;
};

export default function OperatorManagement() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Operator | null>(null);
  const [editTarget, setEditTarget] = useState<Operator | null>(null);
  const [page, setPage] = useState(1);
  const [deletePending, startDeleteTransition] = useTransition();
  const [statusPending, startStatusTransition] = useTransition();

  // Password reset form state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [pwdPending, startPwdTransition] = useTransition();

  useEffect(() => {
    fetchOperatorsAction()
      .then((result) => setOperators((result as Operator[]) ?? []))
      .catch((err) => console.error("Failed to load operators:", err));
  }, []);

  const filteredOps = useMemo(
    () =>
      operators.filter(
        (op) =>
          op.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          op.badgeId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (op.email ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [operators, searchQuery],
  );

  const totalPages = Math.max(1, Math.ceil(filteredOps.length / PAGE_SIZE));
  const pagedOps = filteredOps.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    startDeleteTransition(async () => {
      const res = await deleteOperatorAction(target.id);
      if (res.success) {
        setOperators((prev) => prev.filter((op) => op.id !== target.id));
        toast.success("Operator and account removed");
      } else {
        toast.error(res.error ?? "Failed to remove operator");
      }
    });
  };

  const handleToggleStatus = (op: Operator) => {
    const next = op.status === "ON_DUTY" ? "OFF_DUTY" : "ON_DUTY";
    startStatusTransition(async () => {
      const res = await updateOperatorStatusAction(op.id, next);
      if (res.success) {
        setOperators((prev) =>
          prev.map((o) => (o.id === op.id ? { ...o, status: next } : o))
        );
        toast.success(`${op.name} marked ${next.replace("_", " ")}`);
      } else {
        toast.error("Failed to update status");
      }
    });
  };

  const handleResetPassword = () => {
    setPwdError("");
    if (!newPassword || !confirmPwd) { setPwdError("Both fields are required."); return; }
    if (newPassword !== confirmPwd) { setPwdError("Passwords do not match."); return; }
    if (newPassword.length < 8) { setPwdError("Minimum 8 characters."); return; }
    if (!editTarget?.userId) { setPwdError("Operator has no linked account."); return; }

    const userId = editTarget.userId;
    startPwdTransition(async () => {
      const res = await resetOperatorPasswordAction(userId, newPassword);
      if (res.success) {
        toast.success(`Password reset for ${editTarget.name}`);
        setEditTarget(null);
        setNewPassword("");
        setConfirmPwd("");
      } else {
        setPwdError(res.error ?? "Failed to reset password");
      }
    });
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Toaster />
      <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white dark:bg-slate-900 p-8 rounded-md border-b-4 border-slate-900 shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <HardHat className="text-orange-600" size={20} />
              <span className="text-slate-400 font-semibold tracking-[0.2em] text-[10px] uppercase">
                Workforce Registry
              </span>
            </div>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
              Operator Management
            </h2>
            <p className="text-slate-500 mt-2 text-sm font-medium uppercase tracking-tight">
              Manage authorized personnel and field access permissions.
            </p>
          </div>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-slate-800 cursor-pointer rounded-md hover:bg-black text-white font-black uppercase text-[10px] tracking-widest h-12 px-8 shadow-xl"
          >
            <UserPlus size={16} className="mr-2" /> New Operator
          </Button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md group">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-600 transition-colors"
              size={18}
            />
            <Input
              placeholder="Search by Name, Badge ID, or Email..."
              className="pl-12 h-12 bg-white rounded-md dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            />
          </div>
          <Button
            variant="outline"
            className="h-12 px-6 font-black uppercase text-[10px] rounded-lg tracking-widest border-2"
          >
            <Filter size={16} className="mr-2" /> Filter Status
          </Button>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Operator Identity</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Assigned Asset</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Duty Status</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pagedOps.map((op) => {
                const isOnDuty = op.status === "ON_DUTY";
                return (
                  <tr key={op.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    {/* Identity */}
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center font-black text-slate-600 shrink-0">
                          {op.name?.charAt(0) ?? "O"}
                        </div>
                        <div>
                          <p className="font-black text-sm uppercase tracking-tight">{op.name}</p>
                          <p className="text-[10px] font-mono font-bold text-orange-600">{op.badgeId}</p>
                          {op.email && (
                            <p className="text-[10px] text-slate-400 font-medium">{op.email}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Assigned asset */}
                    <td className="p-5">
                      <Badge variant="outline" className="font-mono font-bold text-[10px] px-2 py-0 border-slate-300">
                        {op.currentAsset?.name ?? op.currentAssetId ?? "UNASSIGNED"}
                      </Badge>
                    </td>

                    {/* Duty status — clickable toggle */}
                    <td className="p-5">
                      <button
                        onClick={() => handleToggleStatus(op)}
                        disabled={statusPending}
                        title={`Click to mark ${isOnDuty ? "Off Duty" : "On Duty"}`}
                        className="flex items-center gap-2 cursor-pointer group disabled:opacity-60"
                      >
                        {isOnDuty
                          ? <ToggleRight size={22} className="text-green-500 group-hover:text-green-700 transition-colors" />
                          : <ToggleLeft size={22} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
                        }
                        <span className={`text-[11px] font-black uppercase tracking-tighter ${isOnDuty ? "text-green-600" : "text-slate-400"}`}>
                          {op.status?.replace(/_/g, " ") ?? "Unknown"}
                        </span>
                      </button>
                    </td>

                    {/* Actions — direct buttons, no dropdown */}
                    <td className="p-5">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setEditTarget(op); setNewPassword(""); setConfirmPwd(""); setPwdError(""); }}
                          className="h-8 px-3 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 hover:text-blue-700 gap-1.5"
                          title="Reset password"
                        >
                          <KeyRound size={13} /> Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(op)}
                          disabled={deletePending}
                          className="h-8 px-3 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 hover:text-red-700 gap-1.5"
                          title="Remove operator"
                        >
                          <Trash2 size={13} /> Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredOps.length === 0 && (
            <div className="p-20 text-center space-y-3">
              <IdCard size={48} className="mx-auto text-slate-200" />
              <p className="text-slate-400 font-black uppercase tracking-tighter">
                No operators found
              </p>
            </div>
          )}

          {filteredOps.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-800 px-4">
              <PaginationBar
                page={page}
                totalPages={totalPages}
                onChange={setPage}
                totalItems={filteredOps.length}
                itemsPerPage={PAGE_SIZE}
              />
            </div>
          )}
        </div>

        {/* Confirm delete modal */}
        <ConfirmModal
          open={!!deleteTarget}
          title="Remove Operator"
          message={`This will permanently delete ${deleteTarget?.name}'s operator profile and login account. This cannot be undone.`}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteTarget(null)}
          loading={deletePending}
        />

        {/* Password reset dialog */}
        <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
          <DialogContent className="sm:max-w-sm border-t-8 border-blue-600">
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <div className="p-2 bg-blue-100 rounded">
                  <KeyRound className="text-blue-600" size={18} />
                </div>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter">
                  Reset Password
                </DialogTitle>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {editTarget?.name} — Set a new login password
              </p>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  New Password <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Confirm Password <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  placeholder="Repeat new password"
                  className="font-bold"
                />
              </div>
              {pwdError && (
                <p className="text-xs text-red-600 font-bold">{pwdError}</p>
              )}
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={() => setEditTarget(null)} className="font-bold uppercase text-[10px]">
                Cancel
              </Button>
              <Button
                onClick={handleResetPassword}
                disabled={pwdPending}
                className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest px-6 disabled:opacity-60"
              >
                {pwdPending ? "Saving..." : "Reset Password"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add operator modal */}
        <RegisterOperatorModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={(newOp: any) => {
            setOperators((current) => [
              {
                id: newOp.id ?? Math.random(),
                name: newOp.name,
                badgeId: newOp.badgeId,
                email: newOp.email ?? null,
                phone: newOp.phone ?? null,
                userId: newOp.userId ?? null,
                status: "OFF_DUTY",
                currentAssetId: null,
                currentAsset: null,
              },
              ...current,
            ]);
          }}
        />
      </div>
    </main>
  );
}
