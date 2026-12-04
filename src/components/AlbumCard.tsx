"use client";

import React from "react";
import Link from "next/link";
import { Album } from "@/types/music";
import { useMusic } from "@/context/MusicContext";

interface AlbumCardProps {
  album: Album;
  featured?: boolean;
  rank?: number;
  badgeText?: string;
  hideArtistPrefix?: boolean;
}

export default function AlbumCard({
  album,
  featured = false,
  rank,
  badgeText,
  hideArtistPrefix = false,
}: AlbumCardProps) {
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

  const genreLabel =
    album.genres?.data?.map((g) => g.name).join(" / ") || "MUSIC / ALBUM";
  const topMeta =
    album.label || album.release_date?.slice(0, 4) || album.record_type || "ALBUM";
  const displayTitle =
    featured || hideArtistPrefix || !album.artist?.name || album.artist.name === "Unknown Artist"
      ? album.title
      : `${album.artist.name} – ${album.title}`;

  return (
    <article className="post-card relative h-full group">
      <div
        className={`post-card__inner crops-f relative flex flex-col justify-between h-full p-3 sm:p-3.5 ${
          featured ? "min-h-[420px] lg:min-h-[640px]" : "min-h-[290px] sm:min-h-[315px]"
        }`}
      >
        {/* Full-card Link Layer */}
        <Link
          href={`/album/${album.id}`}
          className="absolute inset-0 z-10"
          aria-label={`${album.artist.name} – ${album.title}`}
        />

        {/* Top Header */}
        <header className="relative z-20 pointer-events-none pr-16">
          {/* Top-right Badge (e.g. LATEST on featured card) */}
          {(badgeText || featured) && (
            <div className="absolute top-0 right-0 flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.06em] text-[#ea0f32] font-bold">
              <span>{badgeText || "LATEST"}</span>
            </div>
          )}

          {/* Label / Rank line */}
          <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.05em] opacity-80 min-h-[16px] mb-1 truncate">
            {rank !== undefined ? `#${rank < 10 ? `0${rank}` : rank} // ` : ""}
            {featured ? album.artist.name : topMeta}
          </div>

          {/* Bold Uppercase Title */}
          <h2
            className={`display-black leading-[0.94] break-words ${
              featured
                ? "text-3xl sm:text-5xl xl:text-[3.25rem] max-w-[85%]"
                : "text-lg sm:text-[21px] line-clamp-3"
            }`}
          >
            {displayTitle}
          </h2>
        </header>

        {/* Bottom Footer: Left Monospace Meta + Right Flush Square Cover */}
        <footer className="relative z-20 flex items-end justify-between gap-3 mt-6 pointer-events-none">
          {/* Left Meta & Interactive Micro-Actions */}
          <div className="flex flex-col justify-end min-w-0 flex-1 space-y-2">
            {/* Interactive Quick Bar (subtle, pure monospace) */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.05em] opacity-75 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handlePreview}
                className="hover:text-[#ea0f32] underline-offset-2 hover:underline cursor-pointer"
                title="Play 30s Preview"
              >
                ▶ PLAY
              </button>
              <button
                type="button"
                onClick={handleRateClick}
                className="hover:text-[#ea0f32] underline-offset-2 hover:underline cursor-pointer"
                title="Rate 1–10"
              >
                {userRating ? `★ ${userRating}/10` : "★ RATE"}
              </button>
              <button
                type="button"
                onClick={handleWatchlistClick}
                className={`hover:text-[#ea0f32] underline-offset-2 hover:underline cursor-pointer ${
                  isBookmarked ? "text-[#ea0f32] font-bold" : ""
                }`}
                title="Toggle Saved"
              >
                {isBookmarked ? "✓ SAVED" : "+ SAVE"}
              </button>
            </div>

            {/* IMDb Rating + Genre */}
            <div className="font-mono text-[10px] sm:text-[11px] uppercase leading-[1.35] tracking-[0.04em]">
              <div className="font-bold mb-0.5">
                AMDB {album.imdbRating || 8.6}/10
                {album.release_date ? ` · ${album.release_date.slice(0, 4)}` : ""}
              </div>
              <div className="opacity-80 line-clamp-2">{genreLabel}</div>
            </div>
          </div>

          {/* Right Album Artwork (Flush, sharp 0px corners) */}
          <div
            className={`flex-shrink-0 overflow-hidden bg-[#121212] ${
              featured
                ? "w-[55%] max-w-[340px] aspect-square"
                : "w-[48%] max-w-[175px] aspect-square"
            }`}
          >
            <img
              src={album.cover_big || album.cover_medium || album.cover}
              alt={album.title}
              className="w-full h-full object-cover block"
              loading={featured ? "eager" : "lazy"}
            />
          </div>
        </footer>
      </div>
    </article>
  );
}
