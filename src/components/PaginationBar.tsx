"use client";

import React from "react";

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export default function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Build compact page number list with ellipsis
  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "...")[] = [1];

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);
    return pages;
  };

  const handleSelect = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav
      aria-label="Pagination"
      className="mt-14 pt-6 border-t border-black/25 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.06em]"
    >
      {/* Left Telemetry */}
      <div className="text-black/70">
        PAGE {currentPage < 10 ? `0${currentPage}` : currentPage} /{" "}
        {totalPages < 10 ? `0${totalPages}` : totalPages}
        <span className="mx-2 text-black/35">{"//"}</span>
        SHOWING {startItem}–{endItem} OF {totalItems}
      </div>

      {/* Right Page Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelect(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 border border-black/30 bg-[#c1c1bd] text-black hover:bg-[#121212] hover:text-[#e9e9e6] disabled:opacity-35 disabled:hover:bg-[#c1c1bd] disabled:hover:text-black transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          &larr; PREV
        </button>

        {pageNumbers.map((item, idx) =>
          item === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 py-1.5 text-black/50 select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => handleSelect(item)}
              aria-current={item === currentPage ? "page" : undefined}
              className={`min-w-[34px] px-2.5 py-1.5 border transition-colors cursor-pointer ${
                item === currentPage
                  ? "bg-[#121212] text-[#e9e9e6] border-[#121212] border-b-2 border-b-[#ea0f32] font-bold"
                  : "bg-[#c1c1bd] text-black border-black/25 hover:bg-[#121212] hover:text-[#e9e9e6]"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handleSelect(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 border border-black/30 bg-[#c1c1bd] text-black hover:bg-[#121212] hover:text-[#e9e9e6] disabled:opacity-35 disabled:hover:bg-[#c1c1bd] disabled:hover:text-black transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          NEXT &rarr;
        </button>
      </div>
    </nav>
  );
}
