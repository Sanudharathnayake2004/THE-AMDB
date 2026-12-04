import React from "react";
import { notFound } from "next/navigation";
import { getArtistDetails } from "@/lib/api";
import { Album } from "@/types/music";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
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
    return { title: "ARTIST — THE AMDB" };
  }

  return {
    title: `${artist.name.toUpperCase()} — THE AMDB`,
    description: `Studio discography and album ratings for ${artist.name} on THE AMDB.`,
  };
}

export default async function ArtistPage({ params }: PageProps) {
  const { id } = await params;
  const { artist, albums } = await getArtistDetails(id);

  if (!artist && albums.length === 0) {
    notFound();
  }

  const artistName = artist?.name || albums[0]?.artist.name || "ARTIST";
  const artistPicture =
    artist?.picture_xl ||
    artist?.picture_big ||
    albums[0]?.artist.picture_xl ||
    albums[0]?.cover;

  return (
    <div className="w-full">
      {/* Concrete Grey Hero Split */}
      <section className="w-full bg-[#b3b2ae] text-black px-4 sm:px-6 pt-6 sm:pt-10 pb-10 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start lg:items-end">
          <div className="lg:col-span-7">
            <h1
              className="display-black text-black leading-[0.86] break-words"
              style={{ fontSize: "clamp(2.8rem, 8vw, 7rem)" }}
            >
              {artistName}
            </h1>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="crops-f w-full max-w-[340px] aspect-square bg-[#121212]">
              <img
                src={artistPicture}
                alt={artistName}
                className="w-full h-full object-cover block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Matte Black Info Strip */}
      <section className="w-full bg-[#121212] text-[#c1c1bd] font-mono px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em]">
            <span>ARTIST PROFILE</span>
          </div>

          <div className="flex flex-wrap items-center gap-8 text-xs uppercase">
            <div>
              <span className="crops-h crops-h--w text-[10px] lowercase mr-3">
                fans
              </span>
              <span className="text-[#e9e9e6]">
                {(artist?.nb_fan || 350000).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="crops-h crops-h--w text-[10px] lowercase mr-3">
                releases
              </span>
              <span className="text-[#e9e9e6]">{albums.length} CATALOGED</span>
            </div>
          </div>
        </div>
      </section>

      {/* Concrete Grey Discography Grid */}
      <section className="w-full bg-[#b3b2ae] text-black px-4 sm:px-6 py-12 pb-24">
        <h2 className="display-black text-black text-2xl sm:text-4xl mb-10">
          DISCOGRAPHY: {artistName}
        </h2>

        {albums.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {albums.map((album: Album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="font-mono text-xs uppercase text-black/70">
            NO RELEASES CATALOGED FOR THIS ARTIST.
          </div>
        )}
      </section>

      <RatingModal />
    </div>
  );
}
