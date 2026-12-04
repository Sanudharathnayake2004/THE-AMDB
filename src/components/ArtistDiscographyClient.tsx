"use client";

import React, { useMemo, useState, useRef, useEffect } from "react";
import { Album } from "@/types/music";
import AlbumCard from "@/components/AlbumCard";
import PaginationBar from "@/components/PaginationBar";
import { ArrowUpDown, ChevronDown } from "lucide-react";

type SortOption =
  | "popularity"
  | "rating"
  | "year-desc"
  | "year-asc"
  | "title-asc"
  | "title-desc";

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "popularity", label: "POPULARITY" },
  { value: "rating", label: "AMDB RATING" },
  { value: "year-desc", label: "RELEASE YEAR (NEWEST)" },
  { value: "year-asc", label: "RELEASE YEAR (OLDEST)" },
  { value: "title-asc", label: "A–Z TITLE" },
  { value: "title-desc", label: "Z–A TITLE" },
];

const PAGE_SIZE = 10;

interface ArtistDiscographyClientProps {
  artistName: string;
  albums: Album[];
}

export default function ArtistDiscographyClient({
  artistName,
  albums,
}: ArtistDiscographyClientProps) {
  const [sortBy, setSortBy] = useState<SortOption>("popularity");
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortedAlbums = useMemo(() => {
    const list = [...albums];

    list.sort((a, b) => {
      switch (sortBy) {
        case "popularity":
          return (b.fans || 0) - (a.fans || 0);
        case "rating":
          return (b.imdbRating || 0) - (a.imdbRating || 0);
        case "year-desc": {
          const dateA = a.release_date || "0000-00-00";
          const dateB = b.release_date || "0000-00-00";
          return dateB.localeCompare(dateA);
        }
        case "year-asc": {
          const dateA = a.release_date || "9999-99-99";
          const dateB = b.release_date || "9999-99-99";
          return dateA.localeCompare(dateB);
        }
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return list;
  }, [albums, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedAlbums.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageAlbums = sortedAlbums.slice(startIndex, startIndex + PAGE_SIZE);

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label || "POPULARITY";

  const handleSelectSort = (option: SortOption) => {
    setSortBy(option);
    setCurrentPage(1);
    setMenuOpen(false);
  };

  return (
    <section className="w-full bg-[#b3b2ae] text-black px-4 sm:px-6 py-12 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-10 border-b border-black/20">
        <div>
          <h2 className="display-black text-black text-2xl sm:text-4xl leading-none">
            DISCOGRAPHY: {artistName}
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/65 mt-2">
            {albums.length} RELEASES // SORTED BY {currentSortLabel}
          </p>
        </div>

        {/* Interactive Sort Button + Dropdown Menu */}
        {albums.length > 1 && (
          <div ref={dropdownRef} className="relative font-mono self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="listbox"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#c1c1bd] hover:bg-[#121212] hover:text-[#e9e9e6] border border-black/30 text-[11px] uppercase tracking-[0.06em] font-bold transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>SORT: {currentSortLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="listbox"
                aria-label="Sort artist albums"
                className="absolute right-0 mt-1.5 w-56 bg-[#121212] text-[#c1c1bd] border border-[#2f2f2b] shadow-xl z-40 divide-y divide-[#222220]"
              >
                {SORT_OPTIONS.map((opt) => {
                  const isActive = sortBy === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => handleSelectSort(opt.value)}
                      className={`w-full text-left px-3.5 py-2.5 text-[11px] uppercase tracking-[0.06em] flex items-center justify-between transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#1c1c1a] text-[#e9e9e6] font-bold"
                          : "hover:bg-[#1a1a18] hover:text-[#e9e9e6]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isActive && (
                        <span className="text-[#ea0f32] font-bold">●</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {albums.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
            {pageAlbums.map((album) => (
              <AlbumCard key={album.id} album={album} hideArtistPrefix />
            ))}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={sortedAlbums.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      ) : (
        <div className="font-mono text-xs uppercase text-black/70">
          NO RELEASES CATALOGED FOR THIS ARTIST.
        </div>
      )}
    </section>
  );
}
