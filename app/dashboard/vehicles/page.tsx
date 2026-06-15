"use client";
import React, { useEffect, useState, useMemo, useTransition } from "react";
import { Search, Filter, X, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AssetCard } from "@/components/AssetCard";
import { RegisterAssetModal } from "@/components/RegisterAssetModal";
import { AssignOperatorModal } from "@/components/AssignOperatorModal";
import { SetMaintenanceModal } from "@/components/SetMaintenanceModal";
import { fetchAssetsAction, deleteAssetAction } from "@/app/actions/assets";
import { getSessionUserAction } from "@/app/actions/auth";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function FleetManager() {
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [fleet, setFleet] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | undefined>(undefined);

  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [reassignTarget, setReassignTarget] = useState<any | null>(null);
  const [maintenanceTarget, setMaintenanceTarget] = useState<any | null>(null);
  const [deletePending, startDeleteTransition] = useTransition();
  const [page, setPage] = useState(1);

  const categories = ["All", "Construction", "Agriculture", "Logistics", "Mining"];

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [assets, user] = await Promise.all([fetchAssetsAction(), getSessionUserAction()]);
        setFleet(assets ?? []);
        setRole((user as any)?.role as string | undefined);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredFleet = useMemo(() => {
    return fleet.filter((asset) => {
      const matchesSearch =
        asset.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (asset.operator?.name ?? "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "All" || asset.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory, fleet]);

  const totalPages = Math.max(1, Math.ceil(filteredFleet.length / PAGE_SIZE));
  const pagedFleet = useMemo(
    () => filteredFleet.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredFleet, page]
  );

  const isPrivileged = role === "ADMIN" || role === "MANAGER";

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    startDeleteTransition(async () => {
      const res = await deleteAssetAction(target.id);
      if (res.success) {
        setFleet((prev) => prev.filter((a) => a.id !== target.id));
        toast.success("Asset deleted");
      } else {
        toast.error(res.error ?? "Failed to delete asset");
      }
    });
  };

  const handleAssigned = (assetId: string, operatorId: number | null, operatorName: string | null) => {
    setFleet((prev) =>
      prev.map((a) =>
        a.id !== assetId
          ? a
          : { ...a, operator: operatorId ? { id: operatorId, name: operatorName } : null }
      )
    );
  };

  const handleMaintenanceSaved = (assetId: string, lastMaintenance: string, nextMaintenance: string | null) => {
    setFleet((prev) =>
      prev.map((a) => {
        if (a.id !== assetId) return a;
        const specs: Record<string, unknown> = { ...((a.specs as Record<string, unknown>) ?? {}), lastMaintenance };
        if (nextMaintenance) specs.nextMaintenance = nextMaintenance;
        else delete specs.nextMaintenance;
        return { ...a, specs };
      })
    );
  };

  return (
    <div className="space-y-8 p-6">
      <Toaster />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Asset"
        message="This will permanently delete the asset and all related records. This cannot be undone."
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deletePending}
      />

      <AssignOperatorModal
        isOpen={!!reassignTarget}
        onClose={() => setReassignTarget(null)}
        asset={reassignTarget}
        currentOperator={reassignTarget?.operator ?? null}
        onAssigned={handleAssigned}
      />

      <SetMaintenanceModal
        isOpen={!!maintenanceTarget}
        onClose={() => setMaintenanceTarget(null)}
        asset={maintenanceTarget}
        onSaved={handleMaintenanceSaved}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900 dark:text-white">
            Fleet Command
          </h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">
            Asset Inventory & Live Dispatch
          </p>
        </div>
        <div className="flex gap-2">
          {isPrivileged && (
            <Button
              onClick={() => setIsRegisterModalOpen(true)}
              className="bg-orange-500 cursor-pointer rounded-md hover:bg-orange-700 font-bold uppercase text-xs gap-2"
            >
              <Plus size={16} /> Register New Asset
            </Button>
          )}
          <RegisterAssetModal
            isOpen={isRegisterModalOpen}
            onClose={() => setIsRegisterModalOpen(false)}
            onSave={(newAsset) => setFleet((current) => [...current, newAsset])}
          />
        </div>
      </div>

      <div className="bg-slate-900 p-2 rounded-xl flex flex-col lg:flex-row items-center gap-2 shadow-xl border border-slate-800">
        <div className="relative w-full lg:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-500 transition-colors" size={18} />
          <Input
            placeholder="Search Serial, Model, or Operator..."
            className="bg-slate-800 cursor-pointer border-none text-white h-12 pl-12 font-bold placeholder:font-medium placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-orange-500 rounded-lg"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto w-full lg:w-auto p-1 no-scrollbar">
          <div className="h-6 w-px bg-slate-700 mx-2 hidden lg:block" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setPage(1); }}
              className={cn(
                "px-4 py-2 cursor-pointer rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                activeCategory === cat
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-2">
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
          Showing <span className="text-orange-600">{loading ? "..." : filteredFleet.length}</span> Assets
          {searchQuery && ` for "${searchQuery}"`}
        </p>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <span className="text-slate-500 font-bold uppercase tracking-widest">Loading assets…</span>
        </div>
      ) : filteredFleet.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 items-stretch">
            {pagedFleet.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                role={role}
                onDelete={isPrivileged ? () => setDeleteTarget(asset) : undefined}
                onReassign={isPrivileged ? () => setReassignTarget(asset) : undefined}
                onSetMaintenance={isPrivileged ? () => setMaintenanceTarget(asset) : undefined}
              />
            ))}
          </div>

          {filteredFleet.length > PAGE_SIZE && (
            <PaginationBar
              page={page}
              totalPages={totalPages}
              onChange={setPage}
              totalItems={filteredFleet.length}
              itemsPerPage={PAGE_SIZE}
            />
          )}
        </>
      ) : (
        <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <Filter size={48} className="text-slate-200 mb-4" />
          <p className="font-black uppercase text-slate-400 tracking-tighter text-xl">No assets match your query</p>
          <Button
            variant="link"
            onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
            className="text-orange-600 font-bold uppercase text-xs"
          >
            Clear all filters
          </Button>
        </div>
      )}
    </div>
  );
}
