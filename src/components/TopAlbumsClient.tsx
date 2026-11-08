"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Album } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import {
  Star,
  List,
  Grid,
  Bookmark,
  Play,
  Plus,
  Check,
  ArrowUpDown,
  Filter,
} from "lucide-react";

interface TopAlbumsClientProps {
  initialAlbums: Album[];
}

export default function TopAlbumsClient({
  initialAlbums,
}: TopAlbumsClientProps) {
  const {
    toggleWatchlist,
    isInWatchlist,
    getUserRating,
    openRatingModal,
    playTrack,
  } = useMusic();

  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("rating");

  const filteredAndSortedAlbums = useMemo(() => {
    let list = [...initialAlbums];

    if (selectedGenre !== "All") {
      const g = selectedGenre.toLowerCase();
      list = list.filter((a) => {
        const genreStr = (
          a.genres?.data?.map((item) => item.name).join(" ") || ""
        ).toLowerCase();
        return genreStr.includes(g) || a.title.toLowerCase().includes(g);
      });
    }

    list.sort((a, b) => {
      if (sortBy === "rating") {
        return (b.imdbRating || 0) - (a.imdbRating || 0);
      }
      if (sortBy === "votes") {
        return (b.imdbVotes || 0) - (a.imdbVotes || 0);
      }
      if (sortBy === "year") {
        const yearA = parseInt(a.release_date?.slice(0, 4) || "0");
        const yearB = parseInt(b.release_date?.slice(0, 4) || "0");
        return yearB - yearA;
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return list;
  }, [initialAlbums, selectedGenre, sortBy]);

  const genres = ["All", "Rock", "Pop", "Electronic", "Hip-Hop", "Jazz", "R&B"];

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 font-mono">
      {/* Catalog Proof Sheet Header */}
      <div className="mb-8 pb-4 border-b border-[#242424]">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#ea0f32] font-bold mb-1">
          <RedScribble />
          <span>MASTER ARCHIVE INDEX // PROOF SHEET 2026</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white font-sans">
          AMDb Top 250 Releases
        </h1>
        <p className="text-xs uppercase text-[#888880] mt-2 max-w-2xl">
          The definitive ranking of recorded music history as voted by registered AMDb users // minimum 25,000 ratings threshold
        </p>
      </div>

      {/* Control Station (blimp.gr style) */}
      <div className="bg-[#121212] p-4 border border-[#252525] mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Genre filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <span className="text-xs font-bold text-[#777] mr-2">
            SPECTRUM:
          </span>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1 text-xs font-bold uppercase transition flex-shrink-0 border ${
                selectedGenre === g
                  ? "bg-[#ea0f32] text-white border-[#ea0f32]"
                  : "bg-[#181818] text-[#999] hover:text-white border-[#303030]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Sort & View Mode */}
        <div className="flex items-center gap-4 justify-between md:justify-end">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#777]">SORT:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#181818] border border-[#333] text-xs font-bold text-white px-2.5 py-1.5 focus:outline-none focus:border-[#ea0f32]"
            >
              <option value="rating">AMDb Rating Score</option>
              <option value="votes">Total Vote Count</option>
              <option value="year">Release Year</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>

          <div className="flex items-center border border-[#333]">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 transition ${
                viewMode === "list"
                  ? "bg-[#ea0f32] text-white"
                  : "bg-[#161616] text-[#777] hover:text-white"
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 transition ${
                viewMode === "grid"
                  ? "bg-[#ea0f32] text-white"
                  : "bg-[#161616] text-[#777] hover:text-white"
              }`}
              title="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="text-xs uppercase text-[#777] mb-4 flex items-center justify-between">
        <span>SHOWING {filteredAndSortedAlbums.length} REGISTERED MASTER RELEASES</span>
        <span>TELEMETRY: VERIFIED</span>
      </div>

      {/* Content based on view mode */}
      {viewMode === "list" ? (
        <div className="bg-[#101010] border border-[#242424] divide-y divide-[#1c1c1c]">
          {filteredAndSortedAlbums.map((album, idx) => {
            const rank = idx + 1;
            const rankStr = rank < 10 ? `00${rank}` : rank < 100 ? `0${rank}` : `${rank}`;
            const isBookmarked = isInWatchlist(album.id);
            const userRating = getUserRating(album.id);

            return (
              <div
                key={album.id}
                className="flex items-center justify-between p-4 hover:bg-[#161616] transition group"
              >
                {/* Left: Rank, Poster & Title */}
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <span className="font-mono text-sm text-[#777] w-10 text-right flex-shrink-0 font-bold">
                    #{rankStr}
                  </span>

                  {/* Thumbnail Poster with Crop Marks */}
                  <div className="crops-f relative w-14 sm:w-16 aspect-square flex-shrink-0 bg-[#0c0c0c] border border-[#2a2a2a]">
                    <img
                      src={album.cover_medium || album.cover}
                      alt={album.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => toggleWatchlist(album)}
                      className={`watchlist-ribbon !w-6 !h-8 ${
                        isBookmarked ? "active" : ""
                      }`}
                      title="Bookmark"
                    >
                      {isBookmarked ? (
                        <Check className="w-3 h-3 text-black stroke-[3]" />
                      ) : (
                        <Plus className="w-3 h-3 text-white stroke-[3]" />
                      )}
                    </button>
                  </div>

                  {/* Title & Artist */}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/album/${album.id}`}
                      className="text-sm sm:text-base font-black uppercase text-white group-hover:text-[#ea0f32] transition block truncate font-sans"
                    >
                      {album.title}
                    </Link>

                    <div className="flex items-center gap-2 text-xs text-[#888] mt-0.5 truncate font-mono">
                      <Link
                        href={`/artist/${album.artist.id}`}
                        className="hover:text-white hover:underline"
                      >
                        {album.artist.name}
                      </Link>
                      <span>//</span>
                      <span>{album.release_date?.slice(0, 4) || "LP"}</span>
                      {album.genres?.data?.[0] && (
                        <>
                          <span className="hidden sm:inline">//</span>
                          <span className="hidden sm:inline text-[#666]">
                            {album.genres.data[0].name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Scores & Play */}
                <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0 ml-3">
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-black text-[#f5c518] flex items-center gap-1 justify-end font-mono">
                      <span>★</span>
                      <span>{album.imdbRating || 8.8}</span>
                    </div>
                    <div className="text-[10px] text-[#666] hidden sm:block">
                      {((album.imdbVotes || 120000) / 1000).toFixed(0)}K VOTES
                    </div>
                  </div>

                  <button
                    onClick={() => openRatingModal(album)}
                    className="hidden sm:block text-[11px] uppercase px-2 py-1 border border-[#333] text-[#aaa] hover:text-white hover:border-[#666]"
                  >
                    {userRating ? `★ ${userRating}` : "RATE"}
                  </button>

                  <button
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
                    className="p-2.5 bg-[#1b1b1b] hover:bg-[#ea0f32] text-white transition rounded-none"
                    title="Play 30s preview"
                  >
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {filteredAndSortedAlbums.map((album, idx) => (
            <AlbumCard key={album.id} album={album} rank={idx + 1} />
          ))}
        </div>
      )}

      {/* Global Rating Modal */}
      <RatingModal />
    </div>
  );
}
