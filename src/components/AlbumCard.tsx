"use client";

import React from "react";
import Link from "next/link";
import { Album } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import { RedScribble } from "@/components/BlimpDecorations";
import { Play } from "lucide-react";

interface AlbumCardProps {
  album: Album;
  rank?: number;
  featured?: boolean;
}

export default function AlbumCard({ album, rank, featured = false }: AlbumCardProps) {
  const { playTrack } = useMusic();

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

  const genreName =
    album.genres?.data?.map((g) => g.name).join(", ") ||
    "Ambient / Modern Classical, Indie / Punk";

  const labelName = album.label || "Independent";

  return (
    <article
      className={`crops-f group relative bg-[#b3b2ae] p-4 sm:p-5 flex flex-col justify-between select-none ${
        featured ? "min-h-[460px] sm:min-h-[540px]" : "min-h-[300px] sm:min-h-[340px]"
      }`}
    >
      {/* 1. Header Area: Label & Headline (Exact blimp.gr post-card) */}
      <div>
        {/* Top Meta Line: Label (Left) and LATEST (Right if featured) */}
        <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#121212] mb-2">
          <span className="truncate max-w-[180px] font-medium">
            {labelName}
          </span>

          {featured && (
            <div className="flex items-center gap-1 text-[11px] font-mono uppercase font-bold text-[#121212]">
              <RedScribble className="w-2.5 h-2 text-[#ea0f32]" />
              <span>Latest</span>
            </div>
          )}
        </div>

        {/* Big Bold Headline Title (Exact Helvetica Now Display Black in blimp.gr) */}
        <Link href={`/album/${album.id}`} className="block">
          <h2
            className={`font-black uppercase tracking-[-0.03em] text-[#121212] leading-[0.98] transition-opacity hover:opacity-75 ${
              featured
                ? "text-3xl sm:text-5xl md:text-6xl"
                : "text-lg sm:text-xl md:text-2xl"
            }`}
          >
            {album.artist?.name ? `${album.artist.name} – ${album.title}` : album.title}
          </h2>
        </Link>
      </div>

      {/* 2. Footer Area: Genre (Left) & Album Artwork (Right) */}
      <div className="flex items-end justify-between gap-4 mt-6">
        {/* Genre description in monospace */}
        <div className="text-[10px] sm:text-[11px] font-mono uppercase text-[#121212] tracking-wider max-w-[60%] leading-relaxed">
          <span>{genreName}</span>
          {album.imdbRating && (
            <div className="mt-1 text-[10px] text-[#555] font-bold">
              ★ {album.imdbRating} / 10
            </div>
          )}
        </div>

        {/* Inset Album Cover Artwork with its own crop marks (Image 1 style) */}
        <div
          onClick={handlePreview}
          className={`crops-f relative aspect-square flex-shrink-0 cursor-pointer overflow-hidden group/img ${
            featured
              ? "w-44 sm:w-64 md:w-80"
              : "w-24 sm:w-28 md:w-32"
          }`}
          title="Click to preview track"
        >
          <img
            src={album.cover_big || album.cover_medium || album.cover}
            alt={album.title}
            className="w-full h-full object-cover filter grayscale contrast-125 transition-transform duration-300 group-hover/img:scale-105"
            loading="lazy"
          />

          {/* Hover Play Overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
            <Play className="w-5 h-5 text-white fill-current" />
          </div>
        </div>
      </div>
    </article>
  );
}
