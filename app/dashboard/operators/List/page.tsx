"use client";
import React, { useEffect, useState, useMemo } from "react";

import {
  UserPlus,
  Search,
  MoreVertical,
  Trash2,
  Edit3,
  HardHat,
  IdCard,
  Filter,
  ArrowRightLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RegisterOperatorModal } from "@/components/RegisterOperatorModel";
import { AssignAssetModal } from "@/components/AssignAssetModal";
import { fetchOperatorsAction, assignAssetToOperatorAction } from "@/app/actions/operators";
import { fetchAssetsAction } from "@/app/actions/assets";

type Operator = {
  id: number | string;
  name: string;
  badgeId: string;
  status: string;
  currentAssetId: string | null;
  currentAsset?: { id: string; name?: string };
  lastActive?: string;
};

type Asset = {
  id: string;
  name?: string;
  status?: string;
  category?: string;
};

export default function OperatorManagement() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [fleet, setFleet] = useState<Asset[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOp, setSelectedOp] = useState<Operator | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchOperatorsAction();
        setOperators(result ?? []);
      } catch (err) {
        console.error("Failed to load operators:", err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchAssetsAction();
        setFleet(result ?? []);
      } catch (err) {
        console.error("Failed to load assets:", err);
      }
    };
    loadData();
  }, []);

  const filteredOps = useMemo(
    () =>
      operators.filter(
        (op) =>
          op.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          op.badgeId?.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [operators, searchQuery],
  );

  const handleAssignmentConfirm = async (opId: number | string, assetId: string) => {
    // call server action to persist assignment
    try {
      const res = await assignAssetToOperatorAction(opId, assetId);
      if (res?.success) {
        setOperators((prev) => prev.map((op) => (op.id === res.operator?.id ? { ...op, currentAssetId: assetId, currentAsset: res.operator.currentAsset ?? undefined } : op)));
        setIsAssignModalOpen(false);
      } else {
        console.error("Assignment failed:", res?.error);
        // fallback to optimistic UI update
        setOperators((prev) => prev.map((op) => (op.id === opId ? { ...op, currentAssetId: assetId } : op)));
        setIsAssignModalOpen(false);
      }
    } catch (err) {
      console.error("Assignment error:", err);
      setOperators((prev) => prev.map((op) => (op.id === opId ? { ...op, currentAssetId: assetId } : op)));
      setIsAssignModalOpen(false);
    }
  };

  const handleDelete = (id: number | string) => {
    if (confirm("Are you sure you want to revoke access for this operator?")) {
      setOperators((current) => current.filter((op) => op.id !== id));
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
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

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md group">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-600 transition-colors"
              size={18}
            />
            <Input
              placeholder="Search by Name or Badge ID..."
              className="pl-12 h-12 bg-white rounded-md dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            className="h-12 px-6 font-black uppercase text-[10px] rounded-lg tracking-widest border-2"
          >
            <Filter size={16} className="mr-2" /> Filter Status
          </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-scroll shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Operator Identity
                </th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Assigned Asset
                </th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Duty Status
                </th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Last Activity
                </th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredOps.map((op) => (
                <tr
                  key={op.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors"
                >
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center font-black text-slate-600">
                        {op.name?.charAt(0) ?? "O"}
                      </div>
                      <div>
                        <p className="font-black text-sm uppercase tracking-tight">
                          {op.name}
                        </p>
                        <p className="text-[10px] font-mono font-bold text-orange-600">
                          {op.badgeId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <Badge
                      variant="outline"
                      className="font-mono font-bold text-[10px] px-2 py-0 border-slate-300"
                    >
                      {op.currentAsset?.name ??
                        op.currentAssetId ??
                        "UNASSIGNED"}
                    </Badge>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${op.status === "ON_DUTY" || op.status === "On-Site" ? "bg-green-500 animate-pulse" : "bg-slate-400"}`}
                      />
                      <span className="text-[11px] font-black uppercase tracking-tighter">
                        {op.status?.replaceAll("_", " ") ?? "Unknown"}
                      </span>
                    </div>
                  </td>
                  <td className="p-5 text-xs font-bold text-slate-500">
                    {op.lastActive ?? "N/A"}
                  </td>
                  <td className="p-5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 rounded-md p-0"
                          >
                            <MoreVertical size={16} />
                          </Button>
                        }
                      />
                      <DropdownMenuContent
                        align="end"
                        className="w-48 font-bold text-[10px] uppercase tracking-widest"
                      >
                        <DropdownMenuItem className="cursor-pointer">
                          <Edit3 size={14} className="mr-2" /> Edit Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer"
                          onClick={() => {
                            setSelectedOp(op);
                            setIsAssignModalOpen(true);
                          }}
                        >
                          <ArrowRightLeft size={14} className="mr-2" /> Assign
                          Asset
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer text-red-600 focus:text-red-600"
                          onClick={() => handleDelete(op.id)}
                        >
                          <Trash2 size={14} className="mr-2" /> Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredOps.length === 0 && (
            <div className="p-20 text-center space-y-3">
              <IdCard size={48} className="mx-auto text-slate-200" />
              <p className="text-slate-400 font-black uppercase tracking-tighter">
                No operators found matching your search
              </p>
            </div>
          )}
        </div>

        <AssignAssetModal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          operator={selectedOp}
          fleet={fleet}
          onConfirm={handleAssignmentConfirm}
        />
        <RegisterOperatorModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={(newOp: any) => {
            setOperators((current) => [
              ...current,
              {
                id: newOp.badgeId,
                name: newOp.name,
                badgeId: newOp.badgeId,
                status: "OFF_DUTY",
                currentAssetId: null,
                lastActive: "Just Created",
              },
            ]);
          }}
        />
      </div>
    </main>
  );
}
