"use client";

import React from "react";
import Link from "next/link";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import {
  Bookmark,
  Trash2,
  Disc,
} from "lucide-react";

export default function WatchlistPage() {
  const { watchlist, toggleWatchlist } = useMusic();

  const totalTracks = watchlist.reduce(
    (acc, alb) => acc + (alb.nb_tracks || alb.tracks?.data?.length || 10),
    0
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 font-mono">
      {/* Header */}
      <div className="border-b border-[#242424] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#ea0f32] font-bold mb-1">
            <RedScribble />
            <span>PERSONAL ARCHIVAL QUEUE // TELEMETRY</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white font-sans">
            Want-To-Listen Watchlist
          </h1>
          <p className="text-xs uppercase text-[#888880] mt-1">
            Saved master releases earmarked for deep listening sessions
          </p>
        </div>

        {/* Stats Stamp */}
        <div className="flex items-center gap-4 bg-[#121212] border border-[#262626] px-4 py-2 text-xs font-bold uppercase text-[#c1c1bd]">
          <div>
            <span className="text-[#ea0f32]">{watchlist.length}</span> ALBUMS
          </div>
          <span>//</span>
          <div>
            <span className="text-white">{totalTracks}</span> TRACKS
          </div>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-24 px-4 bg-[#101010] border border-[#222] max-w-xl mx-auto">
          <div className="w-12 h-12 bg-[#1a1a1a] border border-[#333] flex items-center justify-center mx-auto mb-4 text-[#ea0f32]">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black uppercase text-white mb-2 font-sans">
            [ ARCHIVAL QUEUE EMPTY ]
          </h2>
          <p className="text-xs text-[#888] uppercase mb-6 max-w-sm mx-auto">
            Click the ribbon bookmark in the top corner of any album proof sheet to save it here.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/top-albums"
              className="bg-[#ea0f32] hover:bg-[#ff1a35] text-white font-black uppercase text-xs px-5 py-3 transition flex items-center gap-2"
            >
              <span>Inspect Top 250 Index</span>
              <BlimpArrow className="w-3.5 h-3.5 text-white" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {watchlist.map((album) => (
            <div key={album.id} className="relative group">
              <AlbumCard album={album} />
              <button
                onClick={() => toggleWatchlist(album)}
                className="absolute top-2 right-2 p-1.5 bg-[#ea0f32] hover:bg-black text-white transition text-xs opacity-0 group-hover:opacity-100 shadow-xl z-30"
                title="Remove from queue"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Global Rating Modal */}
      <RatingModal />
    </div>
  );
}
