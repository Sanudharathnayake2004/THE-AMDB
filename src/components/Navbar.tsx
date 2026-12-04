"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { Album, Artist } from "@/types/music";
import { Search, X } from "lucide-react";
import LastUpdatedDate, { type DateInfo } from "@/components/LastUpdatedDate";

const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "ARCHIVE", href: "/top-albums" },
  { label: "GENRES", href: "/genres" },
  { label: "ARTISTS", href: "/artists" },
  { label: "RATED", href: "/rated" },
  { label: "SAVED", href: "/saved" },
];

interface NavbarProps {
  lastUpdated?: DateInfo;
}

export default function Navbar({ lastUpdated }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { watchlist, userRatings } = useMusic();
  const ratedCount = Object.keys(userRatings).length;

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [artistResults, setArtistResults] = useState<Artist[]>([]);
  const [searchResults, setSearchResults] = useState<Album[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setArtistResults([]);
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setArtistResults(data.artists || []);
          setSearchResults(data.albums || []);
        }
      } catch (err) {
        console.error("Instant search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 240);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSearchOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="w-full bg-[#121212] text-[#c1c1bd] select-none relative z-50">
      {/* 1. Monumental Full-Width Masthead Row ("THE" ... "AMDB") */}
      <div className="w-full px-3 sm:px-5 pt-1 sm:pt-2 pb-1 flex items-end justify-between overflow-hidden">
        <div className="flex items-end gap-3 sm:gap-5">
          <Link
            href="/"
            className="display-black text-[#c1c1bd] hover:text-[#e9e9e6] transition-colors leading-[0.76] tracking-[-0.045em] block"
            style={{ fontSize: "clamp(3.2rem, 11.2vw, 9.2rem)" }}
          >
            THE
          </Link>

          {/* Cropped Tagline */}
          <div className="hidden md:block mb-1.5 sm:mb-2.5">
            <span className="crops-h crops-h--w font-mono text-[10px] lg:text-[11px] uppercase tracking-[0.22em] px-2 py-0.5 text-[#c1c1bd] whitespace-nowrap">
              ALBUM DATABASE
            </span>
          </div>
        </div>

        <Link
          href="/"
          className="display-black text-[#c1c1bd] hover:text-[#e9e9e6] transition-colors leading-[0.76] tracking-[-0.045em] block"
          style={{ fontSize: "clamp(3.2rem, 11.2vw, 9.2rem)" }}
        >
          AMDB
        </Link>
      </div>

      {/* 2. Compact Monospace Navigation Strip */}
      <div className="w-full px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-y-2 gap-x-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#c1c1bd]">
        {/* Left Nav Links */}
        <nav className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center transition-colors ${
                  isActive
                    ? "text-[#e9e9e6] underline underline-offset-4 decoration-[#ea0f32] decoration-2"
                    : "text-[#c1c1bd] hover:text-[#e9e9e6]"
                }`}
              >
                <span>
                  {item.label}
                  {item.href === "/saved" && watchlist.length > 0
                    ? ` (${watchlist.length})`
                    : ""}
                  {item.href === "/rated" && ratedCount > 0
                    ? ` (${ratedCount})`
                    : ""}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right Telemetry + Prominent Search Button */}
        <div className="flex items-center gap-4 text-[11px] font-mono uppercase tracking-[0.06em] text-[#c1c1bd] ml-auto">
          <span className="hidden lg:inline text-[#a5a5a0]">
            LAST UPDATED: <LastUpdatedDate initialDate={lastUpdated} />
          </span>
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold tracking-[0.08em] border transition-colors cursor-pointer ${
              searchOpen
                ? "bg-[#ea0f32] border-[#ea0f32] text-white"
                : "bg-[#1c1c1a] border-[#55554f] text-[#e9e9e6] hover:bg-[#e9e9e6] hover:text-[#121212] hover:border-[#e9e9e6]"
            }`}
            aria-label="Toggle Search"
          >
            {searchOpen ? (
              <X className="w-3.5 h-3.5" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            <span>SEARCH</span>
          </button>
        </div>
      </div>

      {/* 3. Expandable Minimal Dark Search Drawer */}
      {searchOpen && (
        <div
          ref={searchPanelRef}
          className="w-full bg-[#121212] border-t border-[#262626] px-3 sm:px-5 py-4 font-mono"
        >
          <form onSubmit={handleSearchSubmit} className="max-w-3xl flex items-center gap-3">
            <span className="text-[#ea0f32] text-xs font-bold">&gt;</span>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH ALBUMS, ARTISTS, GENRES..."
              className="flex-1 bg-transparent text-[#e9e9e6] placeholder-[#6e6e68] text-xs sm:text-sm uppercase tracking-wider py-1 focus:outline-none border-b border-[#333] focus:border-[#c1c1bd]"
            />
            <button
              type="submit"
              className="text-[11px] uppercase tracking-wider px-3 py-1.5 border border-[#c1c1bd] text-[#c1c1bd] hover:bg-[#c1c1bd] hover:text-[#121212] transition-colors"
            >
              FIND
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-[11px] uppercase text-[#777] hover:text-[#e9e9e6] px-1"
            >
              ESC
            </button>
          </form>

          {query.trim() && (
            <div className="max-w-3xl mt-3">
              {isSearching ? (
                <div className="text-[11px] uppercase text-[#777] py-2">
                  QUERYING PUBLIC ARCHIVE...
                </div>
              ) : artistResults.length > 0 || searchResults.length > 0 ? (
                <div className="border-t border-[#222] mt-2">
                  {/* Matching Artist Profiles */}
                  {artistResults.length > 0 && (
                    <div className="py-2 border-b border-[#222]">
                      <div className="text-[10px] text-[#7c7c76] uppercase tracking-[0.08em] px-2 pb-1">
                        ARTISTS
                      </div>
                      <div className="divide-y divide-[#1d1d1b]">
                        {artistResults.slice(0, 3).map((artist) => (
                          <Link
                            key={artist.id}
                            href={`/artist/${artist.id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-4 py-2 hover:bg-[#1a1a1a] px-2 transition-colors group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={
                                  artist.picture_small ||
                                  artist.picture_medium ||
                                  artist.picture ||
                                  ""
                                }
                                alt={artist.name}
                                className="w-8 h-8 object-cover flex-shrink-0 bg-[#222]"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold uppercase text-[#e9e9e6] group-hover:text-[#ea0f32] truncate">
                                  {artist.name}
                                </div>
                                <div className="text-[10px] text-[#7c7c76] uppercase">
                                  ARTIST PROFILE
                                  {typeof artist.nb_album === "number"
                                    ? ` // ${artist.nb_album} RELEASES`
                                    : ""}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] text-[#888882] flex-shrink-0">
                              PROFILE &rarr;
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Albums */}
                  {searchResults.length > 0 && (
                    <div className="py-2">
                      <div className="text-[10px] text-[#7c7c76] uppercase tracking-[0.08em] px-2 pb-1">
                        ALBUMS
                      </div>
                      <div className="divide-y divide-[#1d1d1b]">
                        {searchResults.slice(0, 5).map((album) => (
                          <Link
                            key={album.id}
                            href={`/album/${album.id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-4 py-2 hover:bg-[#1a1a1a] px-2 transition-colors group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={album.cover_small || album.cover}
                                alt={album.title}
                                className="w-8 h-8 object-cover flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold uppercase text-[#e9e9e6] group-hover:text-[#ea0f32] truncate">
                                  {album.artist.name} – {album.title}
                                </div>
                                <div className="text-[10px] text-[#7c7c76] uppercase">
                                  {album.release_date
                                    ? `${album.release_date.slice(0, 4)} // `
                                    : ""}
                                  {album.genres?.data?.[0]?.name || "ALBUM"}
                                </div>
                              </div>
                            </div>
                            <span className="text-[11px] text-[#c1c1bd] flex-shrink-0">
                              ★ {album.imdbRating || 8.5}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <Link
                    href={`/search?q=${encodeURIComponent(query)}`}
                    onClick={() => setSearchOpen(false)}
                    className="block py-2 px-2 border-t border-[#222] text-[11px] uppercase text-[#ea0f32] hover:underline"
                  >
                    VIEW ALL RESULTS FOR &ldquo;{query}&rdquo; &rarr;
                  </Link>
                </div>
              ) : (
                <div className="text-[11px] uppercase text-[#777] py-2">
                  NO MATCHING ARTISTS OR RELEASES FOUND.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
