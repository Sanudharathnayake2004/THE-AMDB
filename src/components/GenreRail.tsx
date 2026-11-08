"use client";

import React, { useState, useRef } from "react";
import { Album } from "@/types/music";
import AlbumCard from "./AlbumCard";
import { RedScribble } from "@/components/BlimpDecorations";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface GenreRailProps {
  albums: Album[];
}

const GENRES = ["All", "Rock", "Electronic", "Pop", "Hip-Hop", "R&B", "Jazz"];

export default function GenreRail({ albums }: GenreRailProps) {
  const [selectedGenre, setSelectedGenre] = useState("All");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const filtered = albums.filter((album) => {
    if (selectedGenre === "All") return true;
    const genreStr = (
      album.genres?.data?.map((g) => g.name).join(" ") || ""
    ).toLowerCase();
    const target = selectedGenre.toLowerCase();
    return genreStr.includes(target) || album.title.toLowerCase().includes(target);
  });

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const offset = direction === "left" ? -440 : 440;
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <section className="my-14 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4 pb-2 border-b border-[#242424]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <RedScribble />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
              Explore By Genre
            </h2>
          </div>
          <p className="text-xs uppercase text-[#888880]">
            Classification spectrum // studio albums by sonic movement
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2">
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

      {/* Index Tabs (blimp.gr style) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition flex-shrink-0 border ${
              selectedGenre === genre
                ? "bg-[#ea0f32] text-white border-[#ea0f32]"
                : "bg-[#141414] text-[#a0a09c] hover:text-white hover:bg-[#202020] border-[#303030]"
            }`}
          >
            {genre === selectedGenre && <span className="mr-1">&bull;</span>}
            {genre}
          </button>
        ))}
      </div>

      {/* Album Rail */}
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none scroll-smooth snap-x"
        style={{ scrollbarWidth: "none" }}
      >
        {filtered.length > 0 ? (
          filtered.map((album) => (
            <div
              key={album.id}
              className="flex-shrink-0 w-48 sm:w-56 snap-start"
            >
              <AlbumCard album={album} />
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-xs text-[#888880] bg-[#141414] border border-[#242424] w-full font-mono">
            [ NO ENTRIES CATALOGED UNDER &quot;{selectedGenre.toUpperCase()}&quot; ]
          </div>
        )}
      </div>
    </section>
  );
}
