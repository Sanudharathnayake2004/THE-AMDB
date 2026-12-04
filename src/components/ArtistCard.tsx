"use client";

import React from "react";
import Link from "next/link";
import { Artist } from "@/types/music";

interface ArtistCardProps {
  artist: Artist;
  subtitle?: string;
  metaTop?: string;
}

export default function ArtistCard({
  artist,
  subtitle,
  metaTop,
}: ArtistCardProps) {
  const imgSrc =
    artist.picture_big ||
    artist.picture_medium ||
    artist.picture_xl ||
    artist.picture ||
    "";

  const fanLabel =
    typeof artist.nb_fan === "number"
      ? `${artist.nb_fan.toLocaleString()} FANS`
      : undefined;
  const albumLabel =
    typeof artist.nb_album === "number"
      ? `${artist.nb_album} RELEASES`
      : undefined;

  return (
    <article className="post-card relative h-full group">
      <Link
        href={`/artist/${artist.id}`}
        className="post-card__inner crops-f flex flex-col justify-between h-full min-h-[280px] sm:min-h-[305px] p-3 sm:p-3.5"
      >
        <header>
          <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.05em] opacity-75 mb-1 truncate">
            {metaTop || "ARTIST PROFILE"}
          </div>
          <h2 className="display-black text-xl sm:text-2xl leading-[0.94] line-clamp-2">
            {artist.name}
          </h2>
        </header>

        <footer className="flex items-end justify-between gap-3 mt-6">
          <div className="font-mono text-[10px] sm:text-[11px] uppercase leading-[1.4] flex-1 min-w-0">
            {subtitle ? (
              <div className="font-bold truncate">{subtitle}</div>
            ) : albumLabel ? (
              <div className="font-bold truncate">{albumLabel}</div>
            ) : null}
            {fanLabel && <div className="opacity-75 truncate">{fanLabel}</div>}
          </div>

          <div className="w-[48%] max-w-[165px] aspect-square flex-shrink-0 bg-[#121212] overflow-hidden">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={artist.name}
                className="w-full h-full object-cover block"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-[10px] text-[#777]">
                NO IMAGE
              </div>
            )}
          </div>
        </footer>
      </Link>
    </article>
  );
}
