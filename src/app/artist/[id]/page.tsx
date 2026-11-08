import React from "react";
import { notFound } from "next/navigation";
import { getArtistDetails } from "@/lib/api";
import { Album } from "@/types/music";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import { Mic2, Users, Disc, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { artist } = await getArtistDetails(id);

  if (!artist) {
    return { title: "Artist - The Blimp / AMDb" };
  }

  return {
    title: `${artist.name.toUpperCase()} - Discography & Ratings - The Blimp / AMDb`,
    description: `Catalog pressings, studio albums, and registered ratings for ${artist.name} on AMDb.`,
  };
}

export default async function ArtistPage({ params }: PageProps) {
  const { id } = await params;
  const { artist, albums } = await getArtistDetails(id);

  if (!artist && albums.length === 0) {
    notFound();
  }

  const artistName = artist?.name || albums[0]?.artist.name || "Artist";
  const artistPicture =
    artist?.picture_xl ||
    artist?.picture_big ||
    albums[0]?.artist.picture_xl ||
    albums[0]?.cover;

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 font-mono">
      {/* Return link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs uppercase text-[#888] hover:text-[#ea0f32] mb-6"
      >
        <ArrowLeft className="w-3 h-3" />
        <span>&larr; Return to Index</span>
      </Link>

      {/* Artist Profile Header (blimp.gr style) */}
      <div className="bg-[#121212] border border-[#242424] p-6 sm:p-10 mb-12 flex flex-col sm:flex-row items-center sm:items-end gap-8">
        <div className="crops-f relative w-36 h-36 sm:w-48 sm:h-48 aspect-square flex-shrink-0 bg-[#000] border border-[#333]">
          <img
            src={artistPicture}
            alt={artistName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs uppercase tracking-wider text-[#ea0f32] font-bold mb-1">
            <RedScribble />
            <span>ARCHIVED ARTIST PROFILE // CAT-ID #{id}</span>
          </div>

          <h1 className="text-3xl sm:text-6xl font-black uppercase tracking-tight text-white font-sans leading-[0.95]">
            {artistName}
          </h1>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs uppercase text-[#888880] mt-4 pt-3 border-t border-[#202020]">
            <span>
              FOLLOWERS:{" "}
              <strong className="text-white">
                {(artist?.nb_fan || 350000).toLocaleString()}
              </strong>
            </span>
            <span>//</span>
            <span>
              CATALOG RELEASES:{" "}
              <strong className="text-[#ea0f32]">{albums.length}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Studio Releases */}
      <section className="my-10">
        <div className="flex items-center justify-between pb-2 border-b border-[#242424] mb-6">
          <div className="flex items-center gap-2">
            <RedScribble />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
              Catalog Discography &amp; Releases
            </h2>
          </div>
          <span className="text-xs text-[#888880] uppercase">
            {albums.length} MASTER PRESSINGS
          </span>
        </div>

        {albums.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {albums.map((album: Album, idx: number) => (
              <AlbumCard key={album.id} album={album} rank={idx + 1} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-[#888880] bg-[#121212] border border-[#242424]">
            [ NO CATALOG RELEASES RECORDED ]
          </div>
        )}
      </section>

      {/* Global Rating Modal */}
      <RatingModal />
    </div>
  );
}
