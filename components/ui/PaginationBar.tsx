"use client";
import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationBarProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
}

export function PaginationBar({
  page,
  totalPages,
  onChange,
  totalItems,
  itemsPerPage,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  const start = totalItems && itemsPerPage ? (page - 1) * itemsPerPage + 1 : null;
  const end =
    totalItems && itemsPerPage
      ? Math.min(page * itemsPerPage, totalItems)
      : null;

  const getPages = (): (number | "...")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [1];
    if (page > 3) pages.push("...");
    const rangeStart = Math.max(2, page - 1);
    const rangeEnd = Math.min(totalPages - 1, page + 1);
    for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i);
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex items-center justify-between px-2 py-3 flex-wrap gap-2">
      {start !== null && end !== null && totalItems !== undefined ? (
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Showing{" "}
          <span className="text-slate-900 dark:text-white">
            {start}–{end}
          </span>{" "}
          of <span className="text-slate-900 dark:text-white">{totalItems}</span>
        </p>
      ) : (
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Page{" "}
          <span className="text-slate-900 dark:text-white">{page}</span> of{" "}
          <span className="text-slate-900 dark:text-white">{totalPages}</span>
        </p>
      )}

      <div className="flex gap-1 items-center">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={16} />
        </Button>

        {getPages().map((p, i) =>
          p === "..." ? (
            <span key={`ellipsis-${i}`} className="px-2 text-slate-400 font-bold text-sm">
              …
            </span>
          ) : (
            <Button
              key={p}
              size="sm"
              variant={p === page ? "default" : "ghost"}
              className={`h-8 w-8 font-bold text-xs ${
                p === page ? "bg-orange-600 hover:bg-orange-700 text-white" : ""
              }`}
              onClick={() => onChange(p as number)}
            >
              {p}
            </Button>
          )
        )}

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
