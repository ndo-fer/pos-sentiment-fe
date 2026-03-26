"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getTotalPages } from "@/lib/pagination";

interface PaginationControlsProps {
  pathname: string;
  query?: Record<string, string | undefined>;
  currentItems: number;
  currentPage: number;
  pageSize: number;
  totalCount: number;
}

function buildHref(
  pathname: string,
  query: Record<string, string | undefined>,
  page: number
) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  if (page > 1) {
    params.set("page", page.toString());
  }

  const search = params.toString();
  return search ? `${pathname}?${search}` : pathname;
}

export function PaginationControls({
  pathname,
  query = {},
  currentItems,
  currentPage,
  pageSize,
  totalCount,
}: PaginationControlsProps) {
  const totalPages = getTotalPages(totalCount, pageSize);
  const start = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = totalCount === 0 ? 0 : start + currentItems - 1;
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Menampilkan {start}-{end} dari {totalCount} data.
      </p>

      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          Halaman {currentPage} / {totalPages}
        </span>

        {canGoPrevious ? (
          <Link
            href={buildHref(pathname, query, currentPage - 1)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Link>
        ) : (
          <span
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-50"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </span>
        )}

        {canGoNext ? (
          <Link
            href={buildHref(pathname, query, currentPage + 1)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-50"
            )}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </div>
  );
}
