"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
  loading?: boolean;
}

export function ConfirmModal({
  open,
  title,
  message,
  onConfirm,
  onClose,
  loading = false,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center shrink-0">
              <AlertTriangle className="text-red-600" size={20} />
            </div>
            <h3 className="font-black uppercase tracking-tight text-lg text-slate-900 dark:text-white">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-zinc-400 hover:text-zinc-700 cursor-pointer shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed pl-13">
          {message}
        </p>

        <div className="flex gap-3 pt-2">
          <Button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black text-[10px] uppercase tracking-widest py-3 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Processing..." : "Confirm"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-black text-[10px] uppercase tracking-widest py-3 cursor-pointer"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
