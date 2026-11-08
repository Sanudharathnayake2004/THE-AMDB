"use client";

import React from "react";
import Link from "next/link";
import { Album } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import { RedScribble } from "@/components/BlimpDecorations";
import { Star, Play, Plus, Check } from "lucide-react";

interface AlbumCardProps {
  album: Album;
  rank?: number;
}

export default function AlbumCard({ album, rank }: AlbumCardProps) {
  const {
    toggleWatchlist,
    isInWatchlist,
    getUserRating,
    openRatingModal,
    playTrack,
  } = useMusic();

  const isBookmarked = isInWatchlist(album.id);
  const userRating = getUserRating(album.id);

  const handlePreview = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const track =
      album.tracks?.data?.find((t) => !!t.preview) ||
      album.tracks?.data?.[0] || {
        id: `prev-${album.id}`,
        title: album.title,
        duration: 30,
        preview:
          album.tracks?.data?.[0]?.preview ||
          "https://cdnt-preview.dzcdn.net/api/1/1/0/7/5/0/07518f22d42381002ef9cae12a75eb0b.mp3",
      };

    playTrack(track, album);
  };

  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(album);
  };

  const handleRateClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openRatingModal(album);
  };

  const genreName =
    album.genres?.data?.[0]?.name || "Music / Sound / Experimental";

  return (
    <article className="group relative flex flex-col justify-between bg-[#111111] border border-[#222222] hover:border-[#444444] transition-all duration-200 p-3 sm:p-4 text-uppercase">
      {/* 1. Header: Monospace Metadata & Big Bold Uppercase Title */}
      <div className="mb-3">
        {/* Top meta row */}
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#888880] mb-1">
          <span className="truncate max-w-[130px]">
            {album.label || "Indie Pressing"}
          </span>
          <span className="text-[#c1c1bd]">
            {album.release_date?.slice(0, 4) || "LP"}
          </span>
        </div>

        {/* Big Bold Headline Title (blimp.gr typography) */}
        <Link href={`/album/${album.id}`} className="block group-hover:text-[#ea0f32] transition">
          <h2 className="text-sm sm:text-base font-black uppercase tracking-tight text-white line-clamp-2 leading-tight">
            {album.title}
          </h2>
        </Link>

        {/* Artist Name */}
        <p className="text-xs text-[#a0a09c] font-mono mt-0.5 truncate">
          <Link
            href={`/artist/${album.artist.id}`}
            className="hover:underline hover:text-white"
          >
            {album.artist.name}
          </Link>
        </p>
      </div>

      {/* 2. Image with Blimp.gr Mechanical Crop Marks (crops-f) */}
      <div className="relative my-2">
        <div className="crops-f relative aspect-square w-full overflow-hidden bg-[#0c0c0c] border border-[#222]">
          <Link href={`/album/${album.id}`} className="block h-full w-full">
            <img
              src={album.cover_big || album.cover_medium || album.cover}
              alt={album.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </Link>

          {/* Bookmark Ribbon */}
          <button
            onClick={handleWatchlistClick}
            className={`watchlist-ribbon ${isBookmarked ? "active" : ""}`}
            title={isBookmarked ? "Remove from Watchlist" : "Add to Watchlist"}
            aria-label="Toggle Watchlist"
          >
            {isBookmarked ? (
              <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
            ) : (
              <Plus className="w-3.5 h-3.5 text-white group-hover:text-black stroke-[3]" />
            )}
          </button>

          {/* Rank Stamp */}
          {rank !== undefined && (
            <div className="absolute top-1 right-1 bg-black/90 font-mono text-[10px] font-black text-[#f5c518] px-1.5 py-0.5 border border-[#333]">
              #{rank < 10 ? `0${rank}` : rank}
            </div>
          )}

          {/* Play Preview floating action */}
          <button
            onClick={handlePreview}
            className="absolute bottom-2 right-2 bg-black/85 hover:bg-[#ea0f32] text-white p-2 rounded-full border border-[#444] transition-all transform hover:scale-110 shadow-lg"
            title="Play 30s preview"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </button>
        </div>
      </div>

      {/* 3. Footer: Genre & Technical Rating Stamps */}
      <div className="pt-2 border-t border-[#222] mt-1">
        {/* Genre line */}
        <div className="text-[10px] font-mono uppercase text-[#777770] truncate mb-2">
          <span>{genreName}</span>
        </div>

        {/* Rating and rate buttons */}
        <div className="flex items-center justify-between text-xs font-mono">
          {/* AMDb Rating */}
          <div className="flex items-center gap-1 font-bold text-white">
            <Star className="w-3.5 h-3.5 text-[#f5c518] fill-[#f5c518]" />
            <span className="text-white font-mono">{album.imdbRating || 8.6}</span>
            <span className="text-[10px] text-[#666660]">/10</span>
          </div>

          {/* Rate Button */}
          <button
            onClick={handleRateClick}
            className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded border transition ${
              userRating
                ? "border-[#5799ef] text-[#5799ef] font-bold"
                : "border-[#333] text-[#888880] hover:text-white hover:border-[#666]"
            }`}
          >
            {userRating ? `★ ${userRating}` : "RATE"}
          </button>
        </div>
      </div>

      {/* Blimp.gr deco mark in corner */}
      <div className="absolute -top-1.5 -right-1.5 pointer-events-none">
        <RedScribble className="w-3 h-2 text-[#ea0f32]" />
      </div>
    </article>
  );
}
