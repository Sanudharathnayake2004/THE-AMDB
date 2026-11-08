"use client";

import React, { useRef } from "react";
import { Album } from "@/types/music";
import AlbumCard from "./AlbumCard";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface TopTenRailProps {
  albums: Album[];
  title?: string;
  subtitle?: string;
}

export default function TopTenRail({
  albums,
  title = "Top 10 Albums on AMDb This Week",
  subtitle = "Global listener telemetry // ranked by registered scores",
}: TopTenRailProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const offset = direction === "left" ? -440 : 440;
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  if (!albums || albums.length === 0) return null;

  const top10 = albums.slice(0, 10);

  return (
    <section className="my-14 font-mono">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-2 border-b border-[#242424]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <RedScribble />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
              {title}
            </h2>
          </div>
          <p className="text-xs uppercase text-[#888880]">
            {subtitle}
          </p>
        </div>

        {/* Scroll arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            className="p-2 bg-[#171717] hover:bg-[#252525] border border-[#333] text-gray-300 hover:text-white transition"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="p-2 bg-[#171717] hover:bg-[#252525] border border-[#333] text-gray-300 hover:text-white transition"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Proof Card Rail */}
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none scroll-smooth snap-x"
        style={{ scrollbarWidth: "none" }}
      >
        {top10.map((album, index) => {
          const rank = index + 1;
          return (
            <div
              key={album.id}
              className="flex-shrink-0 w-48 sm:w-56 snap-start"
            >
              <AlbumCard album={album} rank={rank} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
