"use client";

import React from "react";
import Link from "next/link";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";

export default function WatchlistPage() {
  const { watchlist } = useMusic();

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      <header className="mb-12 sm:mb-16">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          WATCHLIST ({watchlist.length})
        </h1>
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 mt-3">
          SAVED RELEASES EARMARKED FOR LISTENING
        </p>
      </header>

      {watchlist.length === 0 ? (
        <div className="font-mono text-xs uppercase space-y-4 max-w-md">
          <p>YOUR WATCHLIST IS CURRENTLY EMPTY.</p>
          <p className="text-black/70">
            CLICK &ldquo;+ WL&rdquo; ON ANY ALBUM PROOF CARD TO SAVE IT HERE.
          </p>
          <Link
            href="/top-albums"
            className="inline-block underline underline-offset-4 hover:text-[#ea0f32]"
          >
            EXPLORE TOP 250 ARCHIVE &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {watchlist.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      )}

      <RatingModal />
    </div>
  );
}
