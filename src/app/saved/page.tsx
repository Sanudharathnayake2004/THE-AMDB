"use client";

import React from "react";
import Link from "next/link";
import { useMusic } from "@/context/MusicContext";
import PaginatedAlbumGrid from "@/components/PaginatedAlbumGrid";
import RatingModal from "@/components/RatingModal";

export default function SavedPage() {
  const { watchlist } = useMusic();

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      <header className="mb-12 sm:mb-16">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          SAVED ({watchlist.length})
        </h1>
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 mt-3">
          SAVED RELEASES EARMARKED FOR LISTENING
        </p>
      </header>

      {watchlist.length === 0 ? (
        <div className="font-mono text-xs uppercase space-y-4 max-w-md">
          <p>YOUR SAVED LIST IS CURRENTLY EMPTY.</p>
          <p className="text-black/70">
            CLICK &ldquo;+ SAVE&rdquo; ON ANY ALBUM PROOF CARD TO SAVE IT HERE.
          </p>
          <Link
            href="/top-albums"
            className="inline-block underline underline-offset-4 hover:text-[#ea0f32]"
          >
            EXPLORE TOP 250 ARCHIVE &rarr;
          </Link>
        </div>
      ) : (
        <PaginatedAlbumGrid albums={watchlist} pageSize={10} />
      )}

      <RatingModal />
    </div>
  );
}
