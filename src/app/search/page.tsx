import React from "react";
import { searchAlbums } from "@/lib/api";
import AlbumCard from "@/components/AlbumCard";
import RatingModal from "@/components/RatingModal";
import { RedScribble, BlimpArrow } from "@/components/BlimpDecorations";
import { Search, Disc, ArrowLeft } from "lucide-react";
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
    title: q ? `Search: "${q.toUpperCase()}" - The Blimp / AMDb` : "Search Music Archive - AMDb",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q || "";
  const albums = await searchAlbums(query);

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 font-mono">
      {/* Header */}
      <div className="border-b border-[#242424] pb-6 mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs uppercase text-[#888] hover:text-[#ea0f32] mb-3"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>&larr; Return to Index</span>
        </Link>

        <div className="flex items-center gap-2 mb-1">
          <RedScribble />
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white font-sans">
            {query ? (
              <>
                Search Query: &ldquo;
                <span className="text-[#ea0f32]">{query}</span>&rdquo;
              </>
            ) : (
              "Master Archive Search"
            )}
          </h1>
        </div>

        <p className="text-xs uppercase text-[#888880] mt-1">
          Telemetry returned {albums.length} matching releases
        </p>
      </div>

      {albums.length === 0 ? (
        <div className="text-center py-20 px-4 bg-[#101010] border border-[#222] max-w-lg mx-auto">
          <Disc className="w-10 h-10 text-[#555] mx-auto mb-3" />
          <h3 className="text-sm font-black uppercase text-white mb-1">
            [ NO RELEASES FOUND FOR &ldquo;{query}&rdquo; ]
          </h3>
          <p className="text-xs text-[#777] uppercase mb-6">
            Try querying for Pink Floyd, The Beatles, Daft Punk, Michael Jackson, or genres like Rock, Electronic, or Hip-Hop.
          </p>
          <Link
            href="/top-albums"
            className="inline-flex items-center gap-2 bg-[#ea0f32] text-white font-black text-xs uppercase px-5 py-3 hover:bg-[#ff1a35] transition"
          >
            <span>Browse Top 250 Releases</span>
            <BlimpArrow className="w-3.5 h-3.5 text-white" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {albums.map((album, idx) => (
            <AlbumCard key={album.id} album={album} rank={idx + 1} />
          ))}
        </div>
      )}

      {/* Global Rating Modal */}
      <RatingModal />
    </div>
  );
}
