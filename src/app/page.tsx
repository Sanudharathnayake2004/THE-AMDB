import React from "react";
import HeroCarousel from "@/components/HeroCarousel";
import TopTenRail from "@/components/TopTenRail";
import GenreRail from "@/components/GenreRail";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import { getTopRatedAlbums, getTrendingAlbums } from "@/lib/api";
import { CURATED_ALBUMS } from "@/lib/curatedAlbums";
import { Award, Disc, Mic2, Star, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export const revalidate = 3600;

export default async function HomePage() {
  const [trending, topRated] = await Promise.all([
    getTrendingAlbums(),
    getTopRatedAlbums(),
  ]);

  const heroAlbums = CURATED_ALBUMS.slice(0, 6);

  const spotlightArtists = [
    {
      id: 860,
      name: "Pink Floyd",
      image: "https://e-cdns-images.dzcdn.net/images/artist/99e5a87b5a593361dfce0320b33ec813/500x500-000000-80-0-0.jpg",
      genre: "Progressive Rock",
      bestAlbum: "The Dark Side of the Moon",
      catalog: "PF-73",
    },
    {
      id: 27,
      name: "Daft Punk",
      image: "https://e-cdns-images.dzcdn.net/images/artist/9941a8779bead3116de0d12e698889aa/500x500-000000-80-0-0.jpg",
      genre: "Electronic",
      bestAlbum: "Discovery",
      catalog: "DP-01",
    },
    {
      id: 259,
      name: "Michael Jackson",
      image: "https://e-cdns-images.dzcdn.net/images/artist/b86d1fc5e592751f8931a78e7bb6c243/500x500-000000-80-0-0.jpg",
      genre: "Pop / R&B",
      bestAlbum: "Thriller",
      catalog: "MJ-82",
    },
    {
      id: 1,
      name: "The Beatles",
      image: "https://e-cdns-images.dzcdn.net/images/artist/a2d98aa8a846b8563c7c2512a97cf542/500x500-000000-80-0-0.jpg",
      genre: "Classic Rock",
      bestAlbum: "Abbey Road",
      catalog: "TB-69",
    },
    {
      id: 399,
      name: "Radiohead",
      image: "https://e-cdns-images.dzcdn.net/images/artist/9c1eb485f81ae5e69e0004ffb6ae39fc/500x500-000000-80-0-0.jpg",
      genre: "Alternative Rock",
      bestAlbum: "OK Computer",
      catalog: "RH-97",
    },
    {
      id: 3349,
      name: "Kendrick Lamar",
      image: "https://e-cdns-images.dzcdn.net/images/artist/b8e0e7a1ad14b8a4f6cfda608c0ef0be/500x500-000000-80-0-0.jpg",
      genre: "Hip-Hop",
      bestAlbum: "To Pimp a Butterfly",
      catalog: "KL-15",
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      {/* 1. Hero Spotlight Carousel */}
      <HeroCarousel albums={heroAlbums} />

      {/* 2. Top 10 on AMDb This Week */}
      <TopTenRail
        albums={trending.length > 0 ? trending : topRated}
        title="Top 10 Telemetry On AMDb"
        subtitle="Ranked by millions of registered global ratings // Updated weekly"
      />

      {/* 3. Explore by Genre Rail */}
      <GenreRail albums={topRated} />

      {/* 4. Top Rated Albums (IMDb Top 250 Preview) */}
      <section className="my-16 font-mono">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-2 border-b border-[#242424]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <RedScribble />
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
                AMDb Top 250 Hall of Fame
              </h2>
            </div>
            <p className="text-xs uppercase text-[#888880]">
              The highest scoring albums in human history // minimum 25,000 ratings
            </p>
          </div>

          <Link
            href="/top-albums"
            className="flex items-center gap-1.5 text-xs font-bold text-[#ea0f32] hover:underline uppercase"
          >
            <span>[ Browse Full Top 250 Index ]</span>
            <BlimpArrow className="w-4 h-4 text-[#ea0f32]" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {topRated.slice(0, 6).map((album, idx) => (
            <AlbumCard key={album.id} album={album} rank={idx + 1} />
          ))}
        </div>
      </section>

      {/* 5. Spotlight Music Visionaries */}
      <section className="my-16 font-mono">
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-[#242424]">
          <RedScribble />
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
            Archived Artists &amp; Visionaries
          </h2>
        </div>
        <p className="text-xs uppercase text-[#888880] mb-6">
          Selected discographies // master tape catalogs
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {spotlightArtists.map((artist) => (
            <Link
              key={artist.id}
              href={`/artist/${artist.id}`}
              className="group p-3 bg-[#111] border border-[#222] hover:border-[#444] transition flex flex-col justify-between"
            >
              <div>
                <div className="text-[10px] text-[#777] mb-2 uppercase">
                  {artist.catalog} // {artist.genre}
                </div>
                <div className="crops-f relative aspect-square w-full mb-3 bg-[#0c0c0c] border border-[#2a2a2a] overflow-hidden">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <h4 className="text-xs font-black uppercase text-white group-hover:text-[#ea0f32] transition truncate">
                  {artist.name}
                </h4>
              </div>

              <div className="mt-2 pt-2 border-t border-[#1f1f1f] text-[10px] text-[#666] truncate">
                &ldquo;{artist.bestAlbum}&rdquo;
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Editorial Deep Dive (blimp.gr Dispatch Style) */}
      <section className="my-16 p-6 sm:p-10 bg-[#121212] border border-[#262626] relative font-mono">
        <div className="absolute top-2 right-3 text-[10px] text-[#ea0f32] font-bold">
          [ DISPATCH 001 // CRITICAL LORE ]
        </div>

        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#ea0f32] font-bold">
            <RedScribble /> AMDb Audio Telemetry &amp; Archive
          </div>
          <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white font-sans">
            Why &ldquo;The Dark Side of the Moon&rdquo; Still Rules All Proof Sheets
          </h3>
          <p className="text-xs sm:text-sm text-[#a0a09c] leading-relaxed">
            50+ years after Abbey Road session engineer Alan Parsons rolled 16-track tape,
            Pink Floyd&apos;s master recording holds the planetary record with over 950 weeks on the charts.
            Inspect the complete track cue sheet, studio test pressing reports, and 30-second audio telemetry.
          </p>

          <div className="pt-4">
            <Link
              href="/album/12114240"
              className="inline-flex items-center gap-2 bg-[#ea0f32] hover:bg-[#ff1a35] text-white font-black uppercase text-xs px-5 py-3 transition"
            >
              <span>Inspect Album Proof Sheet</span>
              <BlimpArrow className="w-3.5 h-3.5 text-white" />
            </Link>
          </div>
        </div>
      </section>

      {/* Global Rating Modal */}
      <RatingModal />
    </div>
  );
}
