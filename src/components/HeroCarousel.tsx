"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Album } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import {
  Play,
  Bookmark,
  Star,
  Check,
  Plus,
} from "lucide-react";

interface HeroCarouselProps {
  albums: Album[];
}

export default function HeroCarousel({ albums }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { toggleWatchlist, isInWatchlist, playTrack } = useMusic();

  if (!albums || albums.length === 0) return null;

  const current = albums[activeIndex];
  const isBookmarked = isInWatchlist(current.id);

  const handlePlayPreview = () => {
    const previewTrack =
      current.tracks?.data?.find((t) => !!t.preview) ||
      current.tracks?.data?.[0] || {
        id: `hero-${current.id}`,
        title: current.title,
        duration: 30,
        preview:
          current.tracks?.data?.[0]?.preview ||
          "https://cdnt-preview.dzcdn.net/api/1/1/0/7/5/0/07518f22d42381002ef9cae12a75eb0b.mp3",
      };
    playTrack(previewTrack, current);
  };

  const upNextList = [
    albums[(activeIndex + 1) % albums.length],
    albums[(activeIndex + 2) % albums.length],
    albums[(activeIndex + 3) % albums.length],
  ];

  return (
    <div className="relative w-full bg-[#141414] border border-[#262626] mb-14 shadow-2xl overflow-hidden rounded-[2px]">
      {/* Top Telemetry Header */}
      <div className="bg-[#181818] px-4 py-2 border-b border-[#242424] flex items-center justify-between text-[11px] font-mono uppercase text-[#7a7a74]">
        <div className="flex items-center gap-2">
          <RedScribble />
          <span className="text-white font-bold">Spotlight Release Of The Week</span>
          <span className="text-[#444]">//</span>
          <span className="text-[#ea0f32]">Proof Sheet Master</span>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <span>CATALOG REF: #{current.id}</span>
          <span>•</span>
          <span>FORMAT: 33⅓ RPM STEREO</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[440px]">
        {/* Left Column: Spotlight Master (8 cols) */}
        <div className="lg:col-span-8 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Meta Tags */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase text-[#9c9c96] mb-3">
              <span className="bg-[#ea0f32] text-white font-black px-2 py-0.5 text-[10px] tracking-wider">
                AMDb ARCHIVE
              </span>
              <span>YEAR: {current.release_date?.slice(0, 4)}</span>
              <span>//</span>
              <span>{current.genres?.data?.[0]?.name || "Master Recording"}</span>
            </div>

            {/* Huge Headline Title */}
            <Link href={`/album/${current.id}`} className="group block mb-2">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white group-hover:text-[#ea0f32] transition-colors leading-[0.95]">
                {current.title}
              </h1>
            </Link>

            {/* Artist Line */}
            <p className="text-base sm:text-lg font-mono text-[#b5b5af] mb-6">
              ARTIST:{" "}
              <Link
                href={`/artist/${current.artist.id}`}
                className="text-white underline decoration-[#ea0f32] decoration-2 underline-offset-4 hover:text-[#ea0f32] transition font-bold"
              >
                {current.artist.name}
              </Link>
            </p>
          </div>

          {/* Center Details: Poster + Spec Sheet */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 my-2 items-center">
            {/* Square Poster with Crop Marks */}
            <div className="sm:col-span-5 relative">
              <div className="crops-f relative aspect-square w-full bg-[#0a0a0a] border border-[#2a2a2a] shadow-xl overflow-hidden">
                <img
                  src={current.cover_xl || current.cover_big || current.cover}
                  alt={current.title}
                  className="w-full h-full object-cover"
                />

                <button
                  onClick={() => toggleWatchlist(current)}
                  className={`watchlist-ribbon ${isBookmarked ? "active" : ""}`}
                  title="Bookmark release"
                >
                  {isBookmarked ? (
                    <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-white stroke-[3]" />
                  )}
                </button>
              </div>
            </div>

            {/* Technical Spec Box */}
            <div className="sm:col-span-7 font-mono text-xs text-[#9c9c96] space-y-3">
              <div className="border border-[#262626] bg-[#101010] p-3.5 space-y-2">
                <div className="flex justify-between border-b border-[#1f1f1f] pb-1.5">
                  <span className="text-[#777]">AMDb SCORE:</span>
                  <span className="text-[#f5c518] font-bold">
                    ★ {current.imdbRating || 9.8} / 10
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#1f1f1f] pb-1.5">
                  <span className="text-[#777]">TOTAL RATINGS:</span>
                  <span className="text-white font-medium">
                    {(current.imdbVotes || 450000).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#1f1f1f] pb-1.5">
                  <span className="text-[#777]">PRESSING LABEL:</span>
                  <span className="text-white truncate max-w-[150px]">
                    {current.label || "Independent"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777]">RUNNING TIME:</span>
                  <span className="text-white">
                    {Math.floor((current.duration || 2500) / 60)} MINUTES
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#80807a] line-clamp-2 leading-relaxed">
                {current.synopsis}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-[#222222]">
            <button
              onClick={handlePlayPreview}
              className="bg-[#ea0f32] hover:bg-[#ff1a35] text-white font-mono font-black uppercase text-xs sm:text-sm px-6 py-3 transition flex items-center gap-2 active:scale-95 shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Stream 30s Preview</span>
            </button>

            <button
              onClick={() => toggleWatchlist(current)}
              className={`font-mono text-xs sm:text-sm uppercase font-bold px-5 py-3 border transition flex items-center gap-2 ${
                isBookmarked
                  ? "bg-[#1c1c1c] border-[#f5c518] text-[#f5c518]"
                  : "bg-[#181818] border-[#333] hover:border-[#666] text-white"
              }`}
            >
              {isBookmarked ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#f5c518] stroke-[3]" />
                  <span>In Watchlist</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Add to Watchlist</span>
                </>
              )}
            </button>

            <Link
              href={`/album/${current.id}`}
              className="font-mono text-xs text-[#9c9c96] hover:text-white uppercase ml-auto flex items-center gap-1.5 font-bold transition"
            >
              <span>Full Cue Sheet &amp; Trivia</span>
              <BlimpArrow className="w-4 h-4 text-[#ea0f32]" />
            </Link>
          </div>
        </div>

        {/* Right Column: Up Next Proofs (4 cols) */}
        <div className="lg:col-span-4 bg-[#111111] border-t lg:border-t-0 lg:border-l border-[#242424] p-6 flex flex-col justify-between font-mono">
          <div>
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#ea0f32] font-black mb-4 pb-2 border-b border-[#222]">
              <span className="flex items-center gap-1.5">
                <RedScribble /> Up Next Proofs
              </span>
              <span className="text-[10px] text-[#7a7a74]">
                {activeIndex + 1} / {albums.length}
              </span>
            </div>

            <div className="space-y-3">
              {upNextList.map((item, idx) => {
                const globalIndex = (activeIndex + idx + 1) % albums.length;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveIndex(globalIndex)}
                    className="w-full text-left p-2.5 bg-[#161616] hover:bg-[#1f1f1f] border border-[#222] hover:border-[#444] transition flex items-center gap-3.5 group rounded-[2px]"
                  >
                    <div className="crops-f w-14 h-14 flex-shrink-0 relative bg-[#0a0a0a] border border-[#2a2a2a] overflow-hidden">
                      <img
                        src={item.cover_medium || item.cover}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-[#ea0f32] font-bold">
                        ★ {item.imdbRating || 9.2} / 10
                      </div>
                      <h4 className="text-xs font-black uppercase text-white group-hover:text-[#ea0f32] transition truncate">
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-[#777] truncate">
                        {item.artist?.name} // {item.release_date?.slice(0, 4)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#202020] mt-4 flex items-center justify-between text-xs text-[#777]">
            <span>TELEMETRY ARCHIVE</span>
            <Link
              href="/top-albums"
              className="text-[#ea0f32] hover:underline font-bold flex items-center gap-1"
            >
              <span>BROWSE TOP 250</span>
              <BlimpArrow className="w-3.5 h-3.5 text-[#ea0f32]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
