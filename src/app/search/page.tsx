import React from "react";
import { searchAlbums, searchArtists } from "@/lib/api";
import PaginatedAlbumGrid from "@/components/PaginatedAlbumGrid";
import ArtistCard from "@/components/ArtistCard";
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

  const [artists, albums] = await Promise.all([
    searchArtists(query, 10),
    searchAlbums(query),
  ]);

  const hasResults = artists.length > 0 || albums.length > 0;

  return (
    <div className="w-full bg-[#b3b2ae] text-black min-h-screen px-4 sm:px-6 pt-8 sm:pt-12 pb-24">
      <header className="mb-12 sm:mb-14">
        <h1 className="display-black text-black text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.95]">
          {query ? `SEARCH: ${query}` : "SEARCH ARCHIVE"}
        </h1>
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 mt-3">
          {artists.length} ARTIST PROFILES // {albums.length} RELEASES FOUND
        </p>
      </header>

      {!hasResults ? (
        <div className="font-mono text-xs uppercase space-y-4 max-w-md">
          <p>NO ARTISTS OR ALBUMS MATCHING &ldquo;{query}&rdquo;.</p>
          <p className="text-black/70">
            TRY SEARCHING FOR DAVID BOWIE, PINK FLOYD, DAFT PUNK, THE BEATLES, OR RADIOHEAD.
          </p>
          <Link
            href="/top-albums"
            className="inline-block underline underline-offset-4 hover:text-[#ea0f32]"
          >
            BROWSE TOP 250 ARCHIVE &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-16">
          {/* Matching Artist Profiles Section */}
          {artists.length > 0 && (
            <section aria-label="Matching Artists">
              <div className="flex items-end justify-between border-b border-black/20 pb-3 mb-7">
                <h2 className="display-black text-black text-xl sm:text-3xl leading-none">
                  ARTISTS ({artists.length})
                </h2>
                <Link
                  href="/artists"
                  className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/70 hover:text-[#ea0f32] underline underline-offset-4"
                >
                  ARTIST SEARCH &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
                {artists.slice(0, 5).map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} />
                ))}
              </div>
            </section>
          )}

          {/* Matching Albums Section */}
          {albums.length > 0 && (
            <section aria-label="Matching Albums">
              <div className="flex items-end justify-between border-b border-black/20 pb-3 mb-7">
                <h2 className="display-black text-black text-xl sm:text-3xl leading-none">
                  ALBUMS &amp; RELEASES ({albums.length})
                </h2>
              </div>

              <PaginatedAlbumGrid albums={albums} pageSize={10} />
            </section>
          )}
        </div>
      )}

      <RatingModal />
    </div>
  );
}
