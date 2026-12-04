"use client";

import React, { useState, useEffect } from "react";
import { Artist } from "@/types/music";
import ArtistCard from "@/components/ArtistCard";
import PaginationBar from "@/components/PaginationBar";
import { Search, X } from "lucide-react";

interface FeaturedArtist extends Artist {
  genre?: string;
  bestAlbum?: string;
  era?: string;
}

interface ArtistsSearchClientProps {
  featuredArtists: FeaturedArtist[];
}

const PAGE_SIZE = 10;

export default function ArtistsSearchClient({
  featuredArtists,
}: ArtistsSearchClientProps) {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [results, setResults] = useState<Artist[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSubmittedQuery("");
      setIsSearching(false);
      setCurrentPage(1);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSubmittedQuery(trimmed);
      setCurrentPage(1);
      try {
        const res = await fetch(
          `/api/search/artists?q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.artists || []);
        }
      } catch (err) {
        console.error("Artist search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsSearching(true);
    setSubmittedQuery(trimmed);
    setCurrentPage(1);
    try {
      const res = await fetch(
        `/api/search/artists?q=${encodeURIComponent(trimmed)}`
      );
      if (res.ok) {
        const data = await res.json();
        setResults(data.artists || []);
      }
    } catch (err) {
      console.error("Artist search failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setSubmittedQuery("");
    setResults([]);
    setCurrentPage(1);
  };

  const isActiveSearch = submittedQuery.length > 0;
  const activeList = isActiveSearch ? results : featuredArtists;
  const totalPages = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = activeList.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      {/* Header with Dedicated Artist-Only Search Bar */}
      <header className="mb-10 sm:mb-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
              ARTISTS
            </h1>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 mt-2">
              {isActiveSearch
                ? isSearching
                  ? `SEARCHING ARTISTS FOR "${submittedQuery}"...`
                  : `${results.length} ARTIST PROFILES FOUND FOR "${submittedQuery}"`
                : "SEARCH BY ARTIST NAME TO EXPLORE PROFILES & DISCOGRAPHIES"}
            </p>
          </div>

          {/* Dedicated Artist Search Form */}
          <form
            onSubmit={handleSubmit}
            className="w-full lg:max-w-xl font-mono"
            role="search"
            aria-label="Search artists by name"
          >
            <div className="crops-f flex items-center bg-[#c1c1bd] border border-black/25 focus-within:bg-[#121212] focus-within:text-[#e9e9e6] transition-colors px-3 py-2.5 gap-2.5 group">
              <Search className="w-4 h-4 flex-shrink-0 opacity-70" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH ARTISTS BY NAME (E.G. DAVID BOWIE, RADIOHEAD)..."
                className="flex-1 bg-transparent text-xs uppercase tracking-[0.06em] placeholder-black/50 group-focus-within:placeholder-[#888882] focus:outline-none min-w-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear artist search"
                  className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="px-3 py-1 bg-[#121212] text-[#e9e9e6] group-focus-within:bg-[#ea0f32] text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer flex-shrink-0"
              >
                SEARCH
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Results / Featured Artists Grid */}
      {isSearching ? (
        <div className="font-mono text-xs uppercase tracking-[0.06em] text-black/70 py-12">
          SEARCHING ARTIST DATABASE...
        </div>
      ) : isActiveSearch && results.length === 0 ? (
        <div className="font-mono text-xs uppercase space-y-3 py-12">
          <p>NO ARTISTS FOUND MATCHING &ldquo;{submittedQuery}&rdquo;.</p>
          <button
            type="button"
            onClick={handleClear}
            className="underline underline-offset-4 hover:text-[#ea0f32] cursor-pointer"
          >
            CLEAR SEARCH &amp; SHOW FEATURED ARTISTS &rarr;
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
            {pageItems.map((artist) => {
              const feat = artist as FeaturedArtist;
              return (
                <ArtistCard
                  key={artist.id}
                  artist={artist}
                  metaTop={feat.era || "ARTIST PROFILE"}
                  subtitle={feat.bestAlbum}
                />
              );
            })}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={activeList.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
