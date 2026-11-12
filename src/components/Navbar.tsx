"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { RedScribble } from "@/components/BlimpDecorations";
import { Search } from "lucide-react";
import { Album } from "@/types/music";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { watchlist } = useMusic();

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Album[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.albums || []);
          setShowDropdown(true);
        }
      } catch (err) {
        console.error("Instant search error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowDropdown(false);
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const isHome = pathname === "/";
  const isArchive = pathname === "/top-albums";
  const isGenres = pathname.startsWith("/search?q=") || pathname === "/genres";
  const isWatchlist = pathname === "/watchlist";

  return (
    <header className="bg-[#121212] text-white select-none border-b border-[#222]">
      {/* 1. Giant Brand Row (Exact copy of blimp.gr Image 1 & 2) */}
      <div className="px-4 sm:px-8 pt-4 pb-2">
        <div className="flex items-baseline justify-between leading-none">
          {/* Left: THE + Tagline */}
          <div className="flex items-baseline gap-4 sm:gap-6">
            <Link
              href="/"
              className="text-[clamp(44px,14vw,140px)] font-black uppercase tracking-[-0.04em] text-white hover:text-white transition-none"
            >
              THE
            </Link>

            <span className="hidden sm:inline-block crops-h text-[11px] font-mono uppercase tracking-[0.25em] text-[#c1c1bd] mb-3">
              s oo n o ver ba balu ma _
            </span>
          </div>

          {/* Right: BLIMP (or AMDb) */}
          <div className="flex items-baseline gap-2">
            <Link
              href="/"
              className="text-[clamp(44px,14vw,140px)] font-black uppercase tracking-[-0.04em] text-white hover:text-white transition-none"
            >
              BLIMP
            </Link>
          </div>
        </div>

        {/* Mobile Tagline */}
        <div className="sm:hidden text-center pb-2">
          <span className="crops-h text-[9px] font-mono uppercase tracking-widest text-[#a0a09c]">
            s oo n o ver ba balu ma _
          </span>
        </div>
      </div>

      {/* 2. Sub-Navigation Bar (Exact copy of blimp.gr Image 1 & 2) */}
      <div className="px-4 sm:px-8 py-2.5 border-t border-[#1e1e1e] flex flex-col md:flex-row md:items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-wider">
        {/* Nav Links */}
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href="/"
            className={`flex items-center gap-1 hover:text-white transition ${
              isHome ? "text-white font-bold" : "text-[#888884]"
            }`}
          >
            {isHome && <RedScribble className="w-2.5 h-2 text-[#ea0f32]" />}
            <span>Home</span>
          </Link>

          <Link
            href="/top-albums"
            className={`flex items-center gap-1 hover:text-white transition ${
              isArchive ? "text-white font-bold" : "text-[#888884]"
            }`}
          >
            {isArchive && <RedScribble className="w-2.5 h-2 text-[#ea0f32]" />}
            <span>Archive</span>
          </Link>

          <Link
            href="/search?q=Ambient"
            className={`flex items-center gap-1 hover:text-white transition ${
              isGenres ? "text-white font-bold" : "text-[#888884]"
            }`}
          >
            <span>Genres</span>
          </Link>

          <Link
            href="/artist/860"
            className="flex items-center gap-1 text-[#888884] hover:text-white transition"
          >
            <span>Artists</span>
          </Link>

          <Link
            href="/top-albums"
            className="flex items-center gap-1 text-[#888884] hover:text-white transition"
          >
            <span>Labels</span>
          </Link>

          <Link
            href="/top-albums"
            className="flex items-center gap-1 text-[#888884] hover:text-white transition"
          >
            <span>Years</span>
          </Link>

          <Link
            href="/watchlist"
            className={`flex items-center gap-1 hover:text-white transition ${
              isWatchlist ? "text-white font-bold" : "text-[#888884]"
            }`}
          >
            {isWatchlist && <RedScribble className="w-2.5 h-2 text-[#ea0f32]" />}
            <span>Watchlist</span>
            {watchlist.length > 0 && (
              <span className="text-[#ea0f32] font-bold">({watchlist.length})</span>
            )}
          </Link>
        </nav>

        {/* Right Info: Last Updated & Search Bar */}
        <div className="flex items-center gap-4 text-[#888884]">
          <div className="hidden sm:block">
            LAST UPDATED: <span className="text-white">19/07/2026</span> //{" "}
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white">
              IG
            </a>{" "}
            <a href="https://mixcloud.com" target="_blank" rel="noreferrer" className="hover:text-white">
              MX
            </a>
          </div>

          {/* Quick Search */}
          <div ref={searchContainerRef} className="relative">
            <form onSubmit={handleSearchSubmit} className="flex items-center border border-[#333] px-2 py-0.5 bg-[#181818]">
              <input
                type="text"
                placeholder="search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setShowDropdown(true);
                }}
                className="bg-transparent text-white text-[11px] font-mono focus:outline-none w-24 sm:w-28 placeholder-[#555]"
              />
              <button type="submit" aria-label="Search">
                <Search className="w-3 h-3 text-[#777] hover:text-white" />
              </button>
            </form>

            {/* Dropdown */}
            {showDropdown && (
              <div className="absolute top-full right-0 mt-1 w-64 bg-[#141414] border border-[#333] z-50 shadow-2xl font-mono text-[10px]">
                {isSearching ? (
                  <div className="p-2 text-[#777]">Searching...</div>
                ) : searchResults.length > 0 ? (
                  <div className="max-h-60 overflow-y-auto divide-y divide-[#222]">
                    {searchResults.map((a) => (
                      <Link
                        key={a.id}
                        href={`/album/${a.id}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 p-2 hover:bg-[#202020]"
                      >
                        <img src={a.cover_small || a.cover} alt={a.title} className="w-6 h-6 object-cover" />
                        <div className="min-w-0 flex-1 truncate">
                          <div className="text-white font-bold truncate">{a.title}</div>
                          <div className="text-[#666] truncate">{a.artist?.name}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-2 text-[#777]">No entries</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
