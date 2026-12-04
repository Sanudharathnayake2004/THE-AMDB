import React from "react";
import { searchAlbums } from "@/lib/api";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import Link from "next/link";
import type { Metadata } from "next";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `SEARCH: ${q.toUpperCase()} — THE AMDB` : "SEARCH — THE AMDB",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q || "";
  const albums = await searchAlbums(query);

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      <header className="mb-12 sm:mb-16">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          {query ? `SEARCH: ${query}` : "SEARCH ARCHIVE"}
        </h1>
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 mt-3">
          {albums.length} MATCHING RELEASES FOUND
        </p>
      </header>

      {albums.length === 0 ? (
        <div className="font-mono text-xs uppercase space-y-4 max-w-md">
          <p>NO ALBUMS MATCHING &ldquo;{query}&rdquo;.</p>
          <p className="text-black/70">
            TRY SEARCHING FOR PINK FLOYD, DAFT PUNK, THE BEATLES, RADIOHEAD, OR ROCK.
          </p>
          <Link
            href="/top-albums"
            className="inline-block underline underline-offset-4 hover:text-[#ea0f32]"
          >
            BROWSE TOP 250 ARCHIVE &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {albums.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      )}

      <RatingModal />
    </div>
  );
}
