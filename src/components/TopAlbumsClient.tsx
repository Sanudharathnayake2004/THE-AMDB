"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Album } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import PaginationBar from "@/components/PaginationBar";

interface TopAlbumsClientProps {
  initialAlbums: Album[];
  pageTitle?: string;
}

const GENRES = ["ALL", "ROCK", "POP", "ELECTRONIC", "HIP-HOP", "JAZZ", "R&B"];
const PAGE_SIZE = 10;

export default function TopAlbumsClient({
  initialAlbums,
  pageTitle = "ARCHIVE: TOP 250 ALBUMS",
}: TopAlbumsClientProps) {
  const {
    toggleWatchlist,
    isInWatchlist,
    getUserRating,
    openRatingModal,
    playTrack,
  } = useMusic();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedGenre, setSelectedGenre] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<string>("rating");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filteredAndSortedAlbums = useMemo(() => {
    let list = [...initialAlbums];

    if (selectedGenre !== "ALL") {
      const g = selectedGenre.toLowerCase();
      list = list.filter((a) => {
        const genreStr = (
          a.genres?.data?.map((item) => item.name).join(" ") || ""
        ).toLowerCase();
        return genreStr.includes(g) || a.title.toLowerCase().includes(g);
      });
    }

    list.sort((a, b) => {
      if (sortBy === "rating") return (b.imdbRating || 0) - (a.imdbRating || 0);
      if (sortBy === "votes") return (b.imdbVotes || 0) - (a.imdbVotes || 0);
      if (sortBy === "year") {
        const yearA = parseInt(a.release_date?.slice(0, 4) || "0", 10);
        const yearB = parseInt(b.release_date?.slice(0, 4) || "0", 10);
        return yearB - yearA;
      }
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

    return list;
  }, [initialAlbums, selectedGenre, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedAlbums.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageAlbums = filteredAndSortedAlbums.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const handleGenreChange = (genre: string) => {
    setSelectedGenre(genre);
    setCurrentPage(1);
  };

  const handleSortChange = (nextSort: string) => {
    setSortBy(nextSort);
    setCurrentPage(1);
  };

  const activeHeadline =
    selectedGenre === "ALL" ? pageTitle : `GENRE: ${selectedGenre}`;

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      {/* Huge Black Uppercase Heading */}
      <header className="mb-10 sm:mb-14">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          {activeHeadline}
        </h1>

        {/* Minimal Monospace Filter & Sort Strip */}
        <div className="mt-6 pt-4 border-t border-black/20 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.06em]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {GENRES.map((g) => {
              const active = selectedGenre === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGenreChange(g)}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "text-black font-bold underline underline-offset-4 decoration-[#ea0f32] decoration-2"
                      : "text-black/65 hover:text-black"
                  }`}
                >
                  <span>{g}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-black/60 hidden md:inline">
              {filteredAndSortedAlbums.length} ALBUMS · PAGE {safePage}/{totalPages}
            </span>
            <span className="text-black/30 hidden md:inline">//</span>

            <label className="inline-flex items-center gap-2">
              <span className="text-black/60">SORT:</span>
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-transparent border-b border-black text-black font-mono text-[11px] uppercase py-0.5 focus:outline-none cursor-pointer"
              >
                <option value="rating">AMDB RATING</option>
                <option value="votes">VOTES</option>
                <option value="year">RELEASE YEAR</option>
                <option value="title">A–Z TITLE</option>
              </select>
            </label>

            <span className="text-black/30">//</span>

            <div className="inline-flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`cursor-pointer ${
                  viewMode === "grid"
                    ? "font-bold underline underline-offset-4 decoration-[#ea0f32] decoration-2"
                    : "text-black/60 hover:text-black"
                }`}
              >
                GRID
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`cursor-pointer ${
                  viewMode === "list"
                    ? "font-bold underline underline-offset-4 decoration-[#ea0f32] decoration-2"
                    : "text-black/60 hover:text-black"
                }`}
              >
                LIST
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Grid View (10 album tiles per page -> 5x2 even rows on desktop) */}
      {pageAlbums.length === 0 ? (
        <div className="font-mono text-xs uppercase text-black/70 py-12">
          NO ALBUMS FOUND FOR THIS FILTER.
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
          {pageAlbums.map((album, idx) => (
            <AlbumCard
              key={album.id}
              album={album}
              rank={startIndex + idx + 1}
            />
          ))}
        </div>
      ) : (
        /* Minimal Monospace Index List View (10 per page) */
        <div className="divide-y divide-black/20 border-t border-b border-black/20 font-mono">
          {pageAlbums.map((album, idx) => {
            const rank = startIndex + idx + 1;
            const rankStr =
              rank < 10 ? `00${rank}` : rank < 100 ? `0${rank}` : `${rank}`;
            const isBookmarked = isInWatchlist(album.id);
            const userRating = getUserRating(album.id);

            return (
              <div
                key={album.id}
                className="flex items-center justify-between gap-4 py-3 px-2 hover:bg-[#121212] hover:text-[#e9e9e6] transition-colors group"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <span className="text-xs w-9 text-right opacity-60 flex-shrink-0">
                    {rankStr}
                  </span>
                  <img
                    src={album.cover_small || album.cover}
                    alt={album.title}
                    className="w-11 h-11 object-cover flex-shrink-0 bg-[#121212]"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/album/${album.id}`}
                      className="display-black text-base sm:text-lg block truncate leading-tight"
                    >
                      {album.artist.name} – {album.title}
                    </Link>
                    <div className="text-[10px] uppercase opacity-70 truncate mt-0.5">
                      {album.release_date ? `${album.release_date.slice(0, 4)} // ` : ""}
                      {album.genres?.data?.[0]?.name || "ALBUM"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[11px] uppercase flex-shrink-0">
                  <span className="font-bold">★ {album.imdbRating || 8.8}</span>
                  <button
                    type="button"
                    onClick={() => openRatingModal(album)}
                    className="hidden sm:inline hover:text-[#ea0f32] cursor-pointer"
                  >
                    {userRating ? `YOU: ${userRating}` : "RATE"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWatchlist(album)}
                    className="hidden sm:inline hover:text-[#ea0f32] cursor-pointer"
                  >
                    {isBookmarked ? "✓ SAVED" : "+ SAVE"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const track =
                        album.tracks?.data?.find((t) => !!t.preview) ||
                        album.tracks?.data?.[0] || {
                          id: `p-${album.id}`,
                          title: album.title,
                          duration: 30,
                          preview:
                            album.tracks?.data?.[0]?.preview ||
                            "https://cdnt-preview.dzcdn.net/api/1/1/0/7/5/0/07518f22d42381002ef9cae12a75eb0b.mp3",
                        };
                      playTrack(track, album);
                    }}
                    className="hover:text-[#ea0f32] cursor-pointer font-bold"
                    title="Play 30s Preview"
                  >
                    ▶ PLAY
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination Tab Bar */}
      <PaginationBar
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={filteredAndSortedAlbums.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <RatingModal />
    </div>
  );
}
