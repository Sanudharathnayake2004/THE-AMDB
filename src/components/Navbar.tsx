"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import {
  Search,
  Bookmark,
  X,
  Star,
  Disc,
  Terminal,
  Activity,
  Menu,
} from "lucide-react";
import { Album } from "@/types/music";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { watchlist } = useMusic();

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Album[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  // Debounced instant search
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
        console.error("Instant search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close dropdown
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

  return (
    <header className="sticky top-0 z-50 bg-[#0d0d0d] border-b border-[#242424] text-[#e5e5e0] select-none font-mono">
      {/* 1. Top Industrial Running Tape / Marquee (blimp.gr signature) */}
      <div className="bg-[#141414] border-b border-[#202020] overflow-hidden py-1 text-[11px] uppercase tracking-wider text-[#999994] flex items-center">
        <div className="animate-marquee flex items-center gap-6 flex-shrink-0 font-bold">
          <span className="flex items-center gap-1.5 text-[#ea0f32]">
            <Activity className="w-3 h-3 animate-pulse" /> NON-RIGID TRANSMISSIONS
          </span>
          <span>•</span>
          <span>NO INTERNAL STRUCTURAL FRAMEWORKS</span>
          <span>•</span>
          <span className="text-[#f5c518]">RUNS ON HELIUM & HIGH-FIDELITY VINYL</span>
          <span>•</span>
          <span>AMDb x THE BLIMP ARCHIVE</span>
          <span>•</span>
          <span>SOON OVER BABALUMA</span>
          <span>•</span>
          <span className="text-[#c1c1bd]">FULL FREQUENCY STEREO SPECIFICATION</span>
          <span>•</span>
          <span className="text-[#ea0f32]">PROOF SHEET EDITION 2026</span>
          <span>•</span>
        </div>
        <div className="animate-marquee flex items-center gap-6 flex-shrink-0 font-bold" aria-hidden="true">
          <span className="flex items-center gap-1.5 text-[#ea0f32]">
            <Activity className="w-3 h-3 animate-pulse" /> NON-RIGID TRANSMISSIONS
          </span>
          <span>•</span>
          <span>NO INTERNAL STRUCTURAL FRAMEWORKS</span>
          <span>•</span>
          <span className="text-[#f5c518]">RUNS ON HELIUM & HIGH-FIDELITY VINYL</span>
          <span>•</span>
          <span>AMDb x THE BLIMP ARCHIVE</span>
          <span>•</span>
          <span>SOON OVER BABALUMA</span>
          <span>•</span>
          <span className="text-[#c1c1bd]">FULL FREQUENCY STEREO SPECIFICATION</span>
          <span>•</span>
          <span className="text-[#ea0f32]">PROOF SHEET EDITION 2026</span>
          <span>•</span>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Left: Brutalist Logo */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-baseline gap-2 group focus:outline-none"
          >
            <span className="text-2xl sm:text-3xl font-black uppercase tracking-tighter text-white group-hover:text-[#ea0f32] transition">
              The Blimp
            </span>
            <span className="bg-[#f5c518] text-black text-[10px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase">
              AMDb
            </span>
          </Link>
          <span className="hidden xl:inline-block text-[11px] text-[#777770] uppercase">
            // Music Proof Archive
          </span>
        </div>

        {/* Center: Monospaced Nav Links with Blimp Red Scribble Bullet */}
        <nav className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-wider font-bold">
          <Link
            href="/"
            className={`flex items-center hover:text-[#ea0f32] transition ${
              pathname === "/" ? "text-white underline decoration-[#ea0f32] decoration-2 underline-offset-4" : "text-[#a0a09c]"
            }`}
          >
            <RedScribble />
            <span>Latest Albums</span>
          </Link>

          <Link
            href="/top-albums"
            className={`flex items-center hover:text-[#ea0f32] transition ${
              pathname === "/top-albums" ? "text-white underline decoration-[#ea0f32] decoration-2 underline-offset-4" : "text-[#a0a09c]"
            }`}
          >
            <RedScribble />
            <span>Top 250 Index</span>
          </Link>

          <Link
            href="/search?q=Rock"
            className="flex items-center hover:text-[#ea0f32] transition text-[#a0a09c]"
          >
            <RedScribble />
            <span>Genres</span>
          </Link>

          <Link
            href="/watchlist"
            className={`flex items-center hover:text-[#ea0f32] transition ${
              pathname === "/watchlist" ? "text-white underline decoration-[#ea0f32] decoration-2 underline-offset-4" : "text-[#a0a09c]"
            }`}
          >
            <RedScribble />
            <span>Watchlist</span>
            {watchlist.length > 0 && (
              <span className="ml-1.5 bg-[#ea0f32] text-white text-[10px] font-mono px-1 rounded">
                {watchlist.length}
              </span>
            )}
          </Link>
        </nav>

        {/* Right: Terminal-Style Search Bar & Timestamp */}
        <div className="flex items-center gap-3 flex-1 sm:flex-none justify-end">
          <div
            ref={searchContainerRef}
            className="relative w-full max-w-xs"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center bg-[#171717] border border-[#333] hover:border-[#555] focus-within:border-[#ea0f32] rounded transition"
            >
              <span className="pl-2.5 text-[#ea0f32] text-xs font-bold font-mono">
                &gt;
              </span>
              <input
                type="text"
                placeholder="search archive..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setShowDropdown(true);
                }}
                className="w-full bg-transparent text-white placeholder-[#666660] text-xs py-1.5 px-2 focus:outline-none font-mono"
              />
              <button
                type="submit"
                className="px-2 text-[#888880] hover:text-[#ea0f32] transition"
                aria-label="Submit search"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Instant search dropdown */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#141414] border border-[#333] rounded shadow-2xl overflow-hidden z-50 font-mono">
                {isSearching ? (
                  <div className="p-3 text-center text-xs text-[#888880]">
                    [ QUERYING DEEZER DATABASE... ]
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#222]">
                    {searchResults.map((album) => (
                      <Link
                        key={album.id}
                        href={`/album/${album.id}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 p-2 hover:bg-[#1f1f1f] transition group"
                      >
                        <img
                          src={album.cover_small || album.cover}
                          alt={album.title}
                          className="w-8 h-8 object-cover flex-shrink-0 border border-[#333]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white uppercase group-hover:text-[#ea0f32] truncate">
                            {album.title}
                          </div>
                          <div className="text-[10px] text-[#888880] truncate">
                            {album.artist?.name} // {album.release_date?.slice(0, 4)}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-[#f5c518] pr-1">
                          ★ {album.imdbRating || 8.5}
                        </span>
                      </Link>
                    ))}
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}`}
                      onClick={() => setShowDropdown(false)}
                      className="block text-center py-2 text-[11px] font-bold text-[#ea0f32] hover:bg-[#1c1c1c] uppercase"
                    >
                      [ SEE ALL RESULTS &rarr; ]
                    </Link>
                  </div>
                ) : (
                  <div className="p-3 text-center text-xs text-[#888880]">
                    [ NO MATCHES FOUND ]
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Last updated timestamp (blimp.gr feature) */}
          <div className="hidden md:flex flex-col text-right text-[10px] text-[#777770] font-mono leading-tight">
            <span>UPDATED: <strong className="text-[#c1c1bd]">19/07/2026</strong></span>
            <span className="text-[9px] text-[#555550]">LOCALE: ATHENS/GR</span>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 text-gray-300 hover:text-white"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#141414] border-t border-[#252525] p-4 font-mono space-y-3 text-xs uppercase tracking-wider">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#ea0f32]"
          >
            <RedScribble /> Latest Albums
          </Link>
          <Link
            href="/top-albums"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#ea0f32]"
          >
            <RedScribble /> AMDb Top 250
          </Link>
          <Link
            href="/watchlist"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-white hover:text-[#ea0f32]"
          >
            <RedScribble /> Watchlist ({watchlist.length})
          </Link>
        </div>
      )}
    </header>
  );
}
