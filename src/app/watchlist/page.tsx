"use client";

import React from "react";
import Link from "next/link";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import { RedScribble } from "@/components/BlimpDecorations";
import { Trash2 } from "lucide-react";

export default function WatchlistPage() {
  const { watchlist, toggleWatchlist } = useMusic();

  return (
    <div className="bg-[#b3b2ae] min-h-screen px-4 sm:px-8 py-6">
      <div className="max-w-[1600px] mx-auto">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#121212] mb-2 font-bold">
          <RedScribble className="w-2.5 h-2 text-[#ea0f32]" />
          <span>Archival Personal Queue</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-[-0.03em] text-[#121212] mb-8 font-sans">
          WATCHLIST: WANT-TO-LISTEN ({watchlist.length})
        </h1>

        {watchlist.length === 0 ? (
          <div className="crops-f bg-[#b3b2ae] p-12 text-center max-w-lg mx-auto font-mono text-xs uppercase text-[#121212]">
            <p className="mb-4">[ ARCHIVAL QUEUE EMPTY ]</p>
            <p className="text-[#555] mb-6">
              Browse the latest albums or Top 250 index to add releases.
            </p>
            <Link
              href="/"
              className="inline-block bg-[#121212] text-white px-5 py-2.5 hover:bg-[#ea0f32] transition font-bold"
            >
              Browse Latest Albums
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
            {watchlist.map((album) => (
              <div key={album.id} className="relative group">
                <AlbumCard album={album} />
                <button
                  onClick={() => toggleWatchlist(album)}
                  className="absolute top-2 right-2 p-1.5 bg-[#ea0f32] text-white transition text-xs opacity-0 group-hover:opacity-100 z-30"
                  title="Remove from queue"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
