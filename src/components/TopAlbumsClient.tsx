"use client";

import React, { useState, useMemo } from "react";
import { Album } from "@/types/music";
import AlbumCard from "@/components/AlbumCard";
import { RedScribble } from "@/components/BlimpDecorations";

interface TopAlbumsClientProps {
  initialAlbums: Album[];
}

const GENRES = [
  "All",
  "Ambient / Modern Classical",
  "Rap / Hip-Hop",
  "Rock / Progressive",
  "Electronic",
  "Avant / Experimental",
];

export default function TopAlbumsClient({
  initialAlbums,
}: TopAlbumsClientProps) {
  const [selectedGenre, setSelectedGenre] = useState<string>("Ambient / Modern Classical");

  const filteredAlbums = useMemo(() => {
    if (selectedGenre === "All") return initialAlbums;
    const g = selectedGenre.toLowerCase();
    return initialAlbums.filter((a) => {
      const genreStr = (
        a.genres?.data?.map((item) => item.name).join(" ") || ""
      ).toLowerCase();
      return (
        genreStr.includes(g) ||
        (g.includes("ambient") && genreStr.includes("classical")) ||
        (g.includes("rock") && genreStr.includes("rock")) ||
        (g.includes("electronic") && genreStr.includes("electronic")) ||
        (g.includes("hip-hop") && genreStr.includes("rap"))
      );
    });
  }, [initialAlbums, selectedGenre]);

  return (
    <div className="bg-[#b3b2ae] min-h-screen px-4 sm:px-8 py-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Genre Filter Pills in monospace */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-4 text-[11px] font-mono uppercase tracking-wider text-[#121212]">
          <span className="font-bold">Filter:</span>
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`hover:underline cursor-pointer transition ${
                selectedGenre === g ? "font-bold text-[#ea0f32]" : "text-[#555]"
              }`}
            >
              {selectedGenre === g && <RedScribble className="w-2.5 h-2 inline-block mr-1 text-[#ea0f32]" />}
              {g}
            </button>
          ))}
        </div>

        {/* Big Bold Headline Title (Exact replica of Image 2) */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-[-0.03em] text-[#121212] mb-8 font-sans">
          GENRE: {selectedGenre}
        </h1>

        {/* 3-Column / 4-Column Grid of Concrete Cards with Crop Marks */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
          {(filteredAlbums.length > 0 ? filteredAlbums : initialAlbums).map((album, idx) => (
            <div key={album.id}>
              <AlbumCard album={album} rank={idx + 1} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
