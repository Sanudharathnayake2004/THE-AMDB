"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Album, Track } from "@/types/music";
import { useMusic } from "@/context/MusicContext";
import AlbumCard from "@/components/AlbumCard";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import { Play, Pause } from "lucide-react";

interface AlbumDetailClientProps {
  album: Album;
  relatedAlbums: Album[];
}

export default function AlbumDetailClient({
  album,
  relatedAlbums,
}: AlbumDetailClientProps) {
  const { playTrack, currentTrack, isPlaying } = useMusic();

  const handlePlaySpecificTrack = (track: Track) => {
    playTrack(track, album);
  };

  const handlePlayFirstTrack = () => {
    const track =
      album.tracks?.data?.find((t) => !!t.preview) ||
      album.tracks?.data?.[0];
    if (track) {
      playTrack(track, album);
    }
  };

  const formatTrackDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const genreName =
    album.genres?.data?.map((g) => g.name).join(" / ") ||
    "Ambient / Modern Classical";

  return (
    <div className="select-none">
      {/* 1. TOP HERO SECTION on Concrete Background (Exact replica of Image 3) */}
      <section className="bg-[#b3b2ae] px-4 sm:px-8 py-8 sm:py-12 border-b border-[#121212]">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12">
          {/* Huge Display Hero Title */}
          <div className="flex-1">
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-[-0.03em] text-[#121212] font-sans leading-[0.88] break-words">
              {album.artist?.name ? `${album.artist.name} – ${album.title}` : album.title}
            </h1>
          </div>

          {/* Large Square Artwork with Corner Crop Marks (Image 3 style) */}
          <div className="w-full sm:w-auto flex-shrink-0 flex justify-center lg:justify-end">
            <div
              onClick={handlePlayFirstTrack}
              className="crops-f relative aspect-square w-64 sm:w-80 md:w-96 cursor-pointer overflow-hidden group shadow-md"
              title="Click to play 30s preview"
            >
              <img
                src={album.cover_xl || album.cover_big || album.cover}
                alt={album.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Play className="w-8 h-8 text-white fill-current" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BOTTOM INFO SECTION on Solid Pitch Black (Exact replica of Image 3) */}
      <section className="bg-[#121212] text-white px-4 sm:px-8 py-10 sm:py-16 font-mono">
        <div className="max-w-[1600px] mx-auto">
          {/* ★ ALBUM INFO (Image 3 Left Tag) */}
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-8 text-white">
            <RedScribble className="w-3 h-2.5 text-[#ea0f32]" />
            <span>Album Info</span>
          </div>

          {/* Meta Row with Bracketed Crop Labels (Image 3 format) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10 text-xs">
            {/* ┌artist + title┐ */}
            <div>
              <span className="crops-bracket text-[10px] text-[#888] lowercase block mb-2">
                artist + title
              </span>
              <div className="text-white uppercase font-bold text-sm">
                {album.artist?.name} – {album.title}
              </div>
            </div>

            {/* ┌genre┐ */}
            <div>
              <span className="crops-bracket text-[10px] text-[#888] lowercase block mb-2">
                genre
              </span>
              <div>
                <Link
                  href={`/search?q=${encodeURIComponent(album.genres?.data?.[0]?.name || "Ambient")}`}
                  className="text-white hover:text-[#ea0f32] underline uppercase font-bold text-sm"
                >
                  {genreName}
                </Link>
              </div>
            </div>

            {/* ┌year┐ */}
            <div>
              <span className="crops-bracket text-[10px] text-[#888] lowercase block mb-2">
                year
              </span>
              <div className="text-white font-bold text-sm">
                {album.release_date?.slice(0, 4) || "2002"}
              </div>
            </div>

            {/* ┌rating┐ */}
            <div>
              <span className="crops-bracket text-[10px] text-[#888] lowercase block mb-2">
                score
              </span>
              <div className="text-[#f5c518] font-bold text-sm">
                ★ {album.imdbRating || 9.8} / 10
              </div>
            </div>
          </div>

          {/* All-Caps Monospaced Description (Image 3 format) */}
          <div className="max-w-4xl text-xs uppercase leading-relaxed text-[#c1c1bd] mb-12 space-y-4">
            <p>{album.synopsis}</p>
          </div>

          {/* Audio Preview Trigger Button */}
          <div className="mb-12">
            <button
              onClick={handlePlayFirstTrack}
              className="bg-[#ea0f32] hover:bg-[#ff1a35] text-white text-xs uppercase font-bold px-6 py-3 transition flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Stream 30s Audio Preview</span>
            </button>
          </div>

          {/* Tracklist Cue Sheet */}
          {album.tracks?.data && album.tracks.data.length > 0 && (
            <div className="my-12">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#888] mb-4">
                Tracklist Specification
              </h3>
              <div className="border border-[#2a2a2a] divide-y divide-[#222] max-w-4xl">
                {album.tracks.data.map((track, idx) => {
                  const isPlayingNow = isPlaying && currentTrack?.id === track.id;
                  const pos = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

                  return (
                    <div
                      key={track.id}
                      onClick={() => handlePlaySpecificTrack(track)}
                      className="flex items-center justify-between p-3 hover:bg-[#1a1a1a] transition cursor-pointer group"
                    >
                      <div className="flex items-center gap-4">
                        <button className="text-[#888] group-hover:text-white">
                          {isPlayingNow ? (
                            <Pause className="w-3.5 h-3.5 fill-current text-[#ea0f32]" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                        </button>
                        <span className="text-xs text-[#666]">{pos}</span>
                        <span className={`text-xs uppercase font-bold ${isPlayingNow ? "text-[#ea0f32]" : "text-white"}`}>
                          {track.title}
                        </span>
                      </div>
                      <span className="text-xs text-[#666]">
                        {formatTrackDuration(track.duration)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* "SOMEWHAT RELATIVE" Section */}
          {relatedAlbums.length > 0 && (
            <div className="mt-16 pt-12 border-t border-[#222]">
              <div className="flex items-baseline gap-3 text-3xl sm:text-5xl font-black uppercase text-white font-sans tracking-tight mb-8">
                <span>SOME</span>
                <span>WHAT</span>
                <span className="text-[#ea0f32] flex items-center">
                  <BlimpArrow className="w-8 h-8 text-[#ea0f32] mr-2" />
                  RELATIVE
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedAlbums.slice(0, 4).map((rel) => (
                  <div key={rel.id}>
                    <AlbumCard album={rel} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
